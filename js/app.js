// Configuration globale (utilise EnergyConfig si disponible)
const CONFIG = window.EnergyConfig ? {
    pricePerKWh: window.EnergyConfig.pricing.pricePerKWh,
    co2PerKWh: window.EnergyConfig.pricing.co2PerKWh,
    baselineConsumption: window.EnergyConfig.pricing.baselineConsumption,
    storageKey: window.EnergyConfig.app.storageKey,
    chartColors: window.EnergyConfig.charts.colors
} : {
    pricePerKWh: 100, // FCFA par kWh
    co2PerKWh: 0.5, // kg CO2 par kWh
    baselineConsumption: 50, // kWh de référence
    storageKey: 'energyTrackData',
    chartColors: {
        primary: '#667eea',
        secondary: '#00d4ff',
        background: 'rgba(102, 126, 234, 0.1)'
    }
};

// Classe principale de l'application
class EnergyTracker {
    constructor() {
        this.energyData = this.loadData();
        this.chart = null;
        this.init();
    }

    init() {
        // Initialiser la date d'aujourd'hui
        const dateInput = document.getElementById('date');
        if (dateInput) {
            dateInput.valueAsDate = new Date();
        }
        
        // Event listeners
        this.setupEventListeners();
        
        // Affichage initial
        this.updateDashboard();
        this.renderTable();
        this.updateChart();
        
        console.log('EnergyTracker initialisé avec', this.energyData.length, 'entrées');
    }

    setupEventListeners() {
        // Formulaire de consommation
        document.getElementById('consumptionForm').addEventListener('submit', (e) => {
            this.handleFormSubmit(e);
        });

        // Export PDF
        const pdfBtn = document.querySelector('[onclick="downloadPDF()"]');
        if (pdfBtn) {
            pdfBtn.onclick = () => this.downloadPDF();
        }
    }

    // Gestion des données
    loadData() {
        const stored = localStorage.getItem(CONFIG.storageKey);
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (error) {
                console.warn('Erreur lors du chargement des données:', error);
            }
        }
        
        // Données par défaut si aucune donnée stockée
        return [
            { date: '2025-10-01', consumption: 45.2, category: 'Production', notes: 'Journée normale' },
            { date: '2025-10-02', consumption: 52.8, category: 'Production', notes: 'Surcharge' },
            { date: '2025-10-03', consumption: 38.5, category: 'Climatisation', notes: 'Journée froide' },
            { date: '2025-10-04', consumption: 61.3, category: 'Production', notes: 'Pic de consommation' },
            { date: '2025-10-05', consumption: 41.2, category: 'Éclairage', notes: 'Normal' },
        ];
    }

    saveData() {
        try {
            localStorage.setItem(CONFIG.storageKey, JSON.stringify(this.energyData));
        } catch (error) {
            console.error('Erreur lors de la sauvegarde:', error);
            this.showNotification('Erreur lors de la sauvegarde des données', 'error');
        }
    }

    // Gestion du formulaire
    handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = this.getFormData();
        if (!this.validateFormData(formData)) {
            return;
        }

        // Vérifier les doublons
        if (this.isDuplicateEntry(formData.date, formData.category)) {
            if (!confirm('Une entrée similaire existe déjà pour cette date et catégorie. Continuer ?')) {
                return;
            }
        }

        // Ajouter les données
        this.energyData.push(formData);
        this.energyData.sort((a, b) => new Date(a.date) - new Date(b.date));

        // Sauvegarder
        this.saveData();

        // Réinitialiser le formulaire
        this.resetForm();

        // Mettre à jour l'affichage
        this.updateDashboard();
        this.renderTable();
        this.updateChart();
        
        // Notification de succès
        this.showNotification(
            window.getConfig ? 
                window.getConfig('messages.success.dataAdded', '✓ Données ajoutées avec succès!') : 
                '✓ Données ajoutées avec succès!', 
            'success'
        );
    }

    getFormData() {
        return {
            date: document.getElementById('date').value,
            consumption: parseFloat(document.getElementById('consumption').value),
            category: document.getElementById('category').value,
            notes: document.getElementById('notes').value.trim()
        };
    }

    validateFormData(data) {
        if (!data.date || !data.consumption || !data.category) {
            this.showNotification('Veuillez remplir tous les champs obligatoires', 'warning');
            return false;
        }

        if (data.consumption <= 0) {
            this.showNotification('La consommation doit être supérieure à 0', 'warning');
            return false;
        }

        if (data.consumption > 1000) {
            if (!confirm('Consommation élevée détectée (' + data.consumption + ' kWh). Confirmer ?')) {
                return false;
            }
        }

        return true;
    }

    isDuplicateEntry(date, category) {
        return this.energyData.some(item => 
            item.date === date && item.category === category
        );
    }

    resetForm() {
        const form = document.getElementById('consumptionForm');
        if (form) {
            form.reset();
            const dateInput = document.getElementById('date');
            if (dateInput) {
                dateInput.valueAsDate = new Date();
            }
        }
    }

    // Mise à jour du tableau de bord
    updateDashboard() {
        if (this.energyData.length === 0) {
            this.setDashboardValues('0', '0', '0', '0');
            return;
        }

        const stats = this.calculateStats();
        this.setDashboardValues(
            stats.total.toFixed(1) + ' kWh',
            stats.avg + ' kWh',
            stats.savings + ' FCFA',
            stats.co2 + ' kg'
        );

        // Alerte si consommation excessive
        if (parseFloat(stats.avg) > CONFIG.baselineConsumption) {
            this.showAlert('⚠️ Attention: Consommation moyenne élevée! Optimisez votre consommation.', 'warning');
        }
    }

    calculateStats() {
        const total = this.energyData.reduce((sum, d) => sum + d.consumption, 0);
        const avg = (total / this.energyData.length).toFixed(1);
        const savings = ((CONFIG.baselineConsumption - avg) * this.energyData.length * CONFIG.pricePerKWh).toFixed(0);
        const co2 = (total * CONFIG.co2PerKWh).toFixed(1);

        return { total, avg, savings, co2 };
    }

    setDashboardValues(total, avg, savings, co2) {
        document.getElementById('totalConsumption').textContent = total;
        document.getElementById('avgConsumption').textContent = avg;
        document.getElementById('savings').textContent = savings;
        document.getElementById('co2').textContent = co2;
    }

    // Gestion du tableau
    renderTable() {
        const tbody = document.getElementById('tableBody');
        tbody.innerHTML = '';

        if (this.energyData.length === 0) {
            const row = tbody.insertRow();
            row.innerHTML = '<td colspan="5" class="text-center">Aucune donnée disponible</td>';
            return;
        }

        this.energyData.forEach((item, index) => {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${this.formatDate(item.date)}</td>
                <td>${item.consumption} kWh</td>
                <td><span class="badge badge-${this.getCategoryColor(item.category)}">${item.category}</span></td>
                <td>${item.notes || '-'}</td>
                <td>
                    <button onclick="app.deleteData(${index})" 
                            style="width: 80px; background: #ff6b6b; font-size: 0.9em;">
                        Supprimer
                    </button>
                </td>
            `;
        });
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR');
    }

    getCategoryColor(category) {
        const colors = {
            'Éclairage': 'warning',
            'Climatisation': 'info',
            'Production': 'primary',
            'Résidentiel': 'success',
            'Autre': 'secondary'
        };
        return colors[category] || 'secondary';
    }

    // Gestion du graphique
    updateChart() {
        const ctx = document.getElementById('consumptionChart');
        
        if (this.chart) {
            this.chart.destroy();
        }

        if (this.energyData.length === 0) {
            ctx.getContext('2d').clearRect(0, 0, ctx.width, ctx.height);
            return;
        }

        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.energyData.map(d => this.formatDate(d.date)),
                datasets: [{
                    label: 'Consommation (kWh)',
                    data: this.energyData.map(d => d.consumption),
                    borderColor: CONFIG.chartColors.primary,
                    backgroundColor: CONFIG.chartColors.background,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: CONFIG.chartColors.primary,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
                }, {
                    label: 'Objectif (kWh)',
                    data: new Array(this.energyData.length).fill(CONFIG.baselineConsumption),
                    borderColor: CONFIG.chartColors.secondary,
                    backgroundColor: 'transparent',
                    borderDash: [5, 5],
                    pointRadius: 0,
                    fill: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        labels: {
                            color: '#333'
                        }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            afterLabel: function(context) {
                                if (context.datasetIndex === 0) {
                                    const item = app.energyData[context.dataIndex];
                                    return `Catégorie: ${item.category}`;
                                }
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: '#666',
                            callback: function(value) {
                                return value + ' kWh';
                            }
                        }
                    },
                    x: {
                        ticks: {
                            color: '#666',
                            maxRotation: 45
                        }
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
    }

    // Suppression de données
    deleteData(index) {
        if (confirm('Êtes-vous sûr de vouloir supprimer cette entrée?')) {
            this.energyData.splice(index, 1);
            this.saveData();
            this.updateDashboard();
            this.renderTable();
            this.updateChart();
            this.showNotification('✓ Données supprimées!', 'success');
        }
    }

    // Notifications
    showAlert(message, type) {
        const alertBox = document.getElementById('alertBox');
        alertBox.innerHTML = `<div class="alert ${type}">${message}</div>`;
        setTimeout(() => {
            alertBox.innerHTML = '';
        }, 4000);
    }

    showNotification(message, type = 'success') {
        // Créer l'élément de notification
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Ajouter au DOM
        document.body.appendChild(notification);
        
        // Supprimer après 3 secondes
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }

    // Export PDF amélioré
    downloadPDF() {
        this.showNotification('Génération du PDF en cours...', 'success');
        
        const element = document.querySelector('.container');
        const opt = {
            margin: 10,
            filename: `rapport-energetique-${new Date().toISOString().split('T')[0]}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { 
                scale: 2,
                useCORS: true,
                allowTaint: true
            },
            jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
        };
        
        html2pdf().set(opt).from(element).save().then(() => {
            this.showNotification('PDF téléchargé avec succès!', 'success');
        }).catch((error) => {
            console.error('Erreur lors de la génération PDF:', error);
            this.showNotification('Erreur lors de la génération du PDF', 'error');
        });
    }

    // Méthodes utilitaires
    exportData() {
        const dataStr = JSON.stringify(this.energyData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `energy-data-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
    }

    clearAllData() {
        if (confirm('Êtes-vous sûr de vouloir supprimer toutes les données? Cette action est irréversible.')) {
            this.energyData = [];
            this.saveData();
            this.updateDashboard();
            this.renderTable();
            this.updateChart();
            this.showNotification('Toutes les données ont été supprimées', 'warning');
        }
    }
}

// Initialiser l'application
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new EnergyTracker();
});

// Fonction globale pour la compatibilité avec le HTML existant
function downloadPDF() {
    if (app) {
        app.downloadPDF();
    }
}