// Module d'analyse avancée pour EnergyTracker
class AdvancedAnalytics {
    constructor(energyTracker) {
        this.tracker = energyTracker;
        this.trends = {};
    }

    // Analyse des tendances
    analyzeTrends() {
        const data = this.tracker.energyData;
        if (data.length < 2) return null;

        // Trier par date
        const sortedData = [...data].sort((a, b) => new Date(a.date) - new Date(b.date));
        
        // Calculer la tendance générale
        const firstHalf = sortedData.slice(0, Math.floor(sortedData.length / 2));
        const secondHalf = sortedData.slice(Math.floor(sortedData.length / 2));
        
        const firstAvg = firstHalf.reduce((sum, d) => sum + d.consumption, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((sum, d) => sum + d.consumption, 0) / secondHalf.length;
        
        const trendPercentage = ((secondAvg - firstAvg) / firstAvg * 100).toFixed(1);
        
        return {
            direction: secondAvg > firstAvg ? 'increase' : 'decrease',
            percentage: Math.abs(trendPercentage),
            firstPeriodAvg: firstAvg.toFixed(1),
            secondPeriodAvg: secondAvg.toFixed(1)
        };
    }

    // Analyse par catégorie
    analyzeByCategory() {
        const data = this.tracker.energyData;
        const categoryStats = {};

        data.forEach(item => {
            if (!categoryStats[item.category]) {
                categoryStats[item.category] = {
                    total: 0,
                    count: 0,
                    items: []
                };
            }
            categoryStats[item.category].total += item.consumption;
            categoryStats[item.category].count++;
            categoryStats[item.category].items.push(item);
        });

        // Calculer les moyennes et pourcentages
        const totalConsumption = data.reduce((sum, d) => sum + d.consumption, 0);
        
        Object.keys(categoryStats).forEach(category => {
            const stats = categoryStats[category];
            stats.average = stats.total / stats.count;
            stats.percentage = (stats.total / totalConsumption * 100).toFixed(1);
        });

        return categoryStats;
    }

    // Détection d'anomalies
    detectAnomalies() {
        const data = this.tracker.energyData;
        if (data.length < 3) return [];

        const consumptions = data.map(d => d.consumption);
        const mean = consumptions.reduce((a, b) => a + b, 0) / consumptions.length;
        const variance = consumptions.reduce((sum, x) => sum + Math.pow(x - mean, 2), 0) / consumptions.length;
        const stdDev = Math.sqrt(variance);
        
        const threshold = 2; // 2 écarts-types
        
        return data.filter(item => {
            const deviation = Math.abs(item.consumption - mean) / stdDev;
            return deviation > threshold;
        }).map(item => ({
            ...item,
            deviation: ((item.consumption - mean) / stdDev).toFixed(2),
            type: item.consumption > mean ? 'high' : 'low'
        }));
    }

    // Prédictions simples
    predictNextPeriod() {
        const data = this.tracker.energyData;
        if (data.length < 5) return null;

        // Utiliser une moyenne mobile pondérée
        const recentData = data.slice(-5);
        const weights = [1, 2, 3, 4, 5]; // Plus de poids pour les données récentes
        
        let weightedSum = 0;
        let totalWeight = 0;
        
        recentData.forEach((item, index) => {
            weightedSum += item.consumption * weights[index];
            totalWeight += weights[index];
        });
        
        const prediction = weightedSum / totalWeight;
        
        // Calculer la confiance basée sur la variance
        const variance = recentData.reduce((sum, item) => 
            sum + Math.pow(item.consumption - prediction, 2), 0) / recentData.length;
        
        const confidence = Math.max(0, Math.min(100, 100 - (variance / prediction * 100)));
        
        return {
            predicted: prediction.toFixed(1),
            confidence: confidence.toFixed(0),
            range: {
                min: (prediction * 0.85).toFixed(1),
                max: (prediction * 1.15).toFixed(1)
            }
        };
    }

    // Recommandations intelligentes
    generateRecommendations() {
        const categoryStats = this.analyzeByCategory();
        const trends = this.analyzeTrends();
        const anomalies = this.detectAnomalies();
        const recommendations = [];

        // Recommandations basées sur les catégories
        Object.entries(categoryStats).forEach(([category, stats]) => {
            if (stats.percentage > 30) {
                recommendations.push({
                    type: 'category',
                    priority: 'high',
                    category: category,
                    message: `${category} représente ${stats.percentage}% de votre consommation. Optimisez cette catégorie en priorité.`,
                    icon: this.getCategoryIcon(category),
                    action: this.getCategoryAction(category)
                });
            }
        });

        // Recommandations basées sur les tendances
        if (trends && trends.direction === 'increase' && parseFloat(trends.percentage) > 10) {
            recommendations.push({
                type: 'trend',
                priority: 'high',
                message: `Votre consommation a augmenté de ${trends.percentage}%. Examinez vos habitudes récentes.`,
                icon: '📈',
                action: 'Analyser les changements récents'
            });
        }

        // Recommandations basées sur les anomalies
        if (anomalies.length > 0) {
            const highAnomalies = anomalies.filter(a => a.type === 'high');
            if (highAnomalies.length > 0) {
                recommendations.push({
                    type: 'anomaly',
                    priority: 'medium',
                    message: `${highAnomalies.length} pic(s) de consommation détecté(s). Vérifiez les équipements.`,
                    icon: '⚠️',
                    action: 'Vérifier les équipements'
                });
            }
        }

        return recommendations.sort((a, b) => {
            const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });
    }

    getCategoryIcon(category) {
        const icons = {
            'Éclairage': '💡',
            'Climatisation': '❄️',
            'Production': '🏭',
            'Résidentiel': '🏠',
            'Autre': '📋'
        };
        return icons[category] || '📊';
    }

    getCategoryAction(category) {
        const actions = {
            'Éclairage': 'Installer des LED ou des détecteurs de mouvement',
            'Climatisation': 'Régler à 24°C et maintenir les filtres',
            'Production': 'Optimiser les horaires de production',
            'Résidentiel': 'Sensibiliser aux éco-gestes',
            'Autre': 'Analyser les équipements de cette catégorie'
        };
        return actions[category] || 'Analyser cette catégorie';
    }

    // Rapport complet d'analyse
    generateAnalyticsReport() {
        return {
            trends: this.analyzeTrends(),
            categories: this.analyzeByCategory(),
            anomalies: this.detectAnomalies(),
            predictions: this.predictNextPeriod(),
            recommendations: this.generateRecommendations(),
            generatedAt: new Date().toISOString()
        };
    }

    // Graphique de répartition par catégorie
    createCategoryChart(canvasId) {
        const categoryStats = this.analyzeByCategory();
        const ctx = document.getElementById(canvasId);
        
        if (!ctx || Object.keys(categoryStats).length === 0) return;

        const colors = [
            '#667eea', '#764ba2', '#00d4ff', '#28a745', 
            '#ffc107', '#dc3545', '#17a2b8', '#6c757d'
        ];

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(categoryStats),
                datasets: [{
                    data: Object.values(categoryStats).map(s => s.total),
                    backgroundColor: colors.slice(0, Object.keys(categoryStats).length),
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const category = context.label;
                                const stats = categoryStats[category];
                                return `${category}: ${context.parsed} kWh (${stats.percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Graphique de tendance mensuelle
    createTrendChart(canvasId) {
        const data = this.tracker.energyData;
        const ctx = document.getElementById(canvasId);
        
        if (!ctx || data.length === 0) return;

        // Grouper par mois
        const monthlyData = {};
        data.forEach(item => {
            const month = item.date.substring(0, 7); // YYYY-MM
            if (!monthlyData[month]) {
                monthlyData[month] = { total: 0, count: 0 };
            }
            monthlyData[month].total += item.consumption;
            monthlyData[month].count++;
        });

        const months = Object.keys(monthlyData).sort();
        const averages = months.map(month => 
            (monthlyData[month].total / monthlyData[month].count).toFixed(1)
        );

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: months.map(month => {
                    const [year, monthNum] = month.split('-');
                    const monthName = new Date(year, monthNum - 1).toLocaleDateString('fr-FR', { month: 'long' });
                    return monthName.charAt(0).toUpperCase() + monthName.slice(1);
                }),
                datasets: [{
                    label: 'Consommation moyenne (kWh)',
                    data: averages,
                    backgroundColor: 'rgba(102, 126, 234, 0.7)',
                    borderColor: '#667eea',
                    borderWidth: 2,
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return value + ' kWh';
                            }
                        }
                    }
                }
            }
        });
    }
}

// Ajouter les méthodes d'analyse à l'app principale
if (typeof window !== 'undefined') {
    window.AdvancedAnalytics = AdvancedAnalytics;
}