// Version simplifiée compatible ES5+ pour EnergyTracker
(function() {
    'use strict';
    
    // Configuration par défaut
    var CONFIG = {
        pricePerKWh: 100,
        co2PerKWh: 0.5,
        baselineConsumption: 50,
        storageKey: 'energyTrackData',
        chartColors: {
            primary: '#667eea',
            secondary: '#00d4ff',
            background: 'rgba(102, 126, 234, 0.1)'
        }
    };
    
    // Utiliser la configuration personnalisée si disponible
    if (window.EnergyConfig) {
        CONFIG.pricePerKWh = window.EnergyConfig.pricing.pricePerKWh || CONFIG.pricePerKWh;
        CONFIG.co2PerKWh = window.EnergyConfig.pricing.co2PerKWh || CONFIG.co2PerKWh;
        CONFIG.baselineConsumption = window.EnergyConfig.pricing.baselineConsumption || CONFIG.baselineConsumption;
        CONFIG.storageKey = window.EnergyConfig.app.storageKey || CONFIG.storageKey;
    }
    
    // Variables globales
    var energyData = [];
    var chart = null;
    
    // Fonction d'initialisation
    function init() {
        // Charger les données
        loadData();
        
        // Initialiser la date
        var dateInput = document.getElementById('date');
        if (dateInput) {
            var today = new Date();
            var dateString = today.getFullYear() + '-' + 
                           String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                           String(today.getDate()).padStart(2, '0');
            dateInput.value = dateString;
        }
        
        // Event listeners
        setupEventListeners();
        
        // Affichage initial
        updateDashboard();
        renderTable();
        
        // Attendre que Chart.js soit chargé
        setTimeout(function() {
            updateChart();
        }, 500);
        
        console.log('EnergyTracker initialisé avec', energyData.length, 'entrées');
    }
    
    function setupEventListeners() {
        var form = document.getElementById('consumptionForm');
        if (form) {
            form.addEventListener('submit', handleFormSubmit);
        }
    }
    
    function loadData() {
        try {
            var stored = localStorage.getItem(CONFIG.storageKey);
            if (stored) {
                energyData = JSON.parse(stored);
            } else {
                // Données par défaut
                energyData = [
                    { date: '2025-10-01', consumption: 45.2, category: 'Production', notes: 'Journée normale' },
                    { date: '2025-10-02', consumption: 52.8, category: 'Production', notes: 'Surcharge' },
                    { date: '2025-10-03', consumption: 38.5, category: 'Climatisation', notes: 'Journée froide' },
                    { date: '2025-10-04', consumption: 61.3, category: 'Production', notes: 'Pic de consommation' },
                    { date: '2025-10-05', consumption: 41.2, category: 'Éclairage', notes: 'Normal' }
                ];
            }
        } catch (error) {
            console.warn('Erreur lors du chargement:', error);
            energyData = [];
        }
    }
    
    function saveData() {
        try {
            localStorage.setItem(CONFIG.storageKey, JSON.stringify(energyData));
        } catch (error) {
            console.error('Erreur sauvegarde:', error);
            showNotification('Erreur lors de la sauvegarde', 'error');
        }
    }
    
    function handleFormSubmit(e) {
        e.preventDefault();
        
        var date = document.getElementById('date').value;
        var consumption = parseFloat(document.getElementById('consumption').value);
        var category = document.getElementById('category').value;
        var notes = document.getElementById('notes').value;
        
        if (!date || !consumption || !category) {
            showNotification('Veuillez remplir tous les champs obligatoires', 'warning');
            return;
        }
        
        if (consumption <= 0) {
            showNotification('La consommation doit être supérieure à 0', 'warning');
            return;
        }
        
        // Ajouter les données
        energyData.push({ date: date, consumption: consumption, category: category, notes: notes });
        energyData.sort(function(a, b) { return new Date(a.date) - new Date(b.date); });
        
        saveData();
        resetForm();
        updateDashboard();
        renderTable();
        updateChart();
        
        showNotification('✓ Données ajoutées avec succès!', 'success');
    }
    
    function resetForm() {
        var form = document.getElementById('consumptionForm');
        if (form) {
            form.reset();
            var dateInput = document.getElementById('date');
            if (dateInput) {
                var today = new Date();
                var dateString = today.getFullYear() + '-' + 
                               String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                               String(today.getDate()).padStart(2, '0');
                dateInput.value = dateString;
            }
        }
    }
    
    function updateDashboard() {
        if (energyData.length === 0) {
            setDashboardValues('0', '0', '0', '0');
            return;
        }
        
        var total = energyData.reduce(function(sum, d) { return sum + d.consumption; }, 0);
        var avg = (total / energyData.length).toFixed(1);
        var savings = ((CONFIG.baselineConsumption - avg) * energyData.length * CONFIG.pricePerKWh).toFixed(0);
        var co2 = (total * CONFIG.co2PerKWh).toFixed(1);
        
        setDashboardValues(
            total.toFixed(1) + ' kWh',
            avg + ' kWh', 
            savings + ' FCFA',
            co2 + ' kg'
        );
        
        if (parseFloat(avg) > CONFIG.baselineConsumption) {
            showAlert('⚠️ Attention: Consommation moyenne élevée!', 'warning');
        }
    }
    
    function setDashboardValues(total, avg, savings, co2) {
        var elements = {
            'totalConsumption': total,
            'avgConsumption': avg,
            'savings': savings,
            'co2': co2
        };
        
        for (var id in elements) {
            var element = document.getElementById(id);
            if (element) {
                element.textContent = elements[id];
            }
        }
    }
    
    function renderTable() {
        var tbody = document.getElementById('tableBody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        if (energyData.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Aucune donnée disponible</td></tr>';
            return;
        }
        
        energyData.forEach(function(item, index) {
            var row = tbody.insertRow();
            row.innerHTML = 
                '<td>' + formatDate(item.date) + '</td>' +
                '<td>' + item.consumption + ' kWh</td>' +
                '<td>' + item.category + '</td>' +
                '<td>' + (item.notes || '-') + '</td>' +
                '<td><button onclick="deleteData(' + index + ')" style="width: 80px; background: #ff6b6b;">Supprimer</button></td>';
        });
    }
    
    function formatDate(dateString) {
        var date = new Date(dateString);
        return date.toLocaleDateString('fr-FR');
    }
    
    function updateChart() {
        var ctx = document.getElementById('consumptionChart');
        if (!ctx) return;
        
        if (typeof Chart === 'undefined') {
            console.warn('Chart.js non disponible');
            return;
        }
        
        if (chart) {
            chart.destroy();
        }
        
        if (energyData.length === 0) {
            return;
        }
        
        chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: energyData.map(function(d) { return formatDate(d.date); }),
                datasets: [{
                    label: 'Consommation (kWh)',
                    data: energyData.map(function(d) { return d.consumption; }),
                    borderColor: CONFIG.chartColors.primary,
                    backgroundColor: CONFIG.chartColors.background,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: CONFIG.chartColors.primary,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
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
                            color: '#666'
                        }
                    }
                }
            }
        });
    }
    
    function deleteData(index) {
        if (confirm('Êtes-vous sûr de vouloir supprimer cette entrée?')) {
            energyData.splice(index, 1);
            saveData();
            updateDashboard();
            renderTable();
            updateChart();
            showNotification('✓ Données supprimées!', 'success');
        }
    }
    
    function showAlert(message, type) {
        var alertBox = document.getElementById('alertBox');
        if (alertBox) {
            alertBox.innerHTML = '<div class="alert ' + type + '">' + message + '</div>';
            setTimeout(function() {
                alertBox.innerHTML = '';
            }, 4000);
        }
    }
    
    function showNotification(message, type) {
        var notification = document.createElement('div');
        notification.className = 'notification ' + type;
        notification.textContent = message;
        notification.style.cssText = 'position: fixed; top: 20px; right: 20px; padding: 15px 20px; border-radius: 8px; color: white; z-index: 1000; background: linear-gradient(135deg, #28a745, #20c997);';
        
        if (type === 'warning') {
            notification.style.background = 'linear-gradient(135deg, #ffc107, #fd7e14)';
        } else if (type === 'error') {
            notification.style.background = 'linear-gradient(135deg, #dc3545, #e91e63)';
        }
        
        document.body.appendChild(notification);
        
        setTimeout(function() {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }
    
    function exportData() {
        var dataStr = JSON.stringify(energyData, null, 2);
        var dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        var link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = 'energy-data-' + new Date().toISOString().split('T')[0] + '.json';
        link.click();
        
        showNotification('Données exportées avec succès!', 'success');
    }
    
    function clearAllData() {
        if (confirm('Êtes-vous sûr de vouloir supprimer toutes les données? Cette action est irréversible.')) {
            energyData = [];
            saveData();
            updateDashboard();
            renderTable();
            updateChart();
            showNotification('Toutes les données ont été supprimées', 'warning');
        }
    }
    
    function downloadPDF() {
        showNotification('Génération du PDF en cours...', 'success');
        
        if (typeof html2pdf === 'undefined') {
            showNotification('Bibliothèque PDF non disponible', 'error');
            return;
        }
        
        var element = document.querySelector('.container');
        var opt = {
            margin: 10,
            filename: 'rapport-energetique-' + new Date().toISOString().split('T')[0] + '.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
        };
        
        html2pdf().set(opt).from(element).save().then(function() {
            showNotification('PDF téléchargé avec succès!', 'success');
        }).catch(function(error) {
            console.error('Erreur PDF:', error);
            showNotification('Erreur lors de la génération du PDF', 'error');
        });
    }
    
    // Rendre les fonctions globales pour compatibilité HTML
    window.deleteData = deleteData;
    window.downloadPDF = downloadPDF;
    window.exportData = exportData;
    window.clearAllData = clearAllData;
    
    // Objet app global pour compatibilité
    window.app = {
        exportData: exportData,
        clearAllData: clearAllData,
        downloadPDF: downloadPDF,
        energyData: energyData
    };
    
    // Initialiser quand le DOM est prêt
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();