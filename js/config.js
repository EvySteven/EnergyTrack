// Configuration globale de l'application EnergyTrack
window.EnergyConfig = {
    // Paramètres économiques
    pricing: {
        pricePerKWh: 100,        // Prix en FCFA par kWh
        currency: 'FCFA',        // Devise
        co2PerKWh: 0.5,         // kg CO2 par kWh (facteur d'émission)
        baselineConsumption: 50  // Consommation de référence en kWh
    },

    // Paramètres de l'application
    app: {
        storageKey: 'energyTrackData',
        maxEntries: 1000,        // Limite d'entrées pour éviter la surcharge
        autoSave: true,          // Sauvegarde automatique
        notifications: true      // Affichage des notifications
    },

    // Thème et interface
    theme: {
        primaryColor: '#667eea',
        secondaryColor: '#00d4ff',
        gradientStart: '#667eea',
        gradientEnd: '#764ba2',
        animationDuration: 300    // ms
    },

    // Paramètres des graphiques
    charts: {
        defaultHeight: 300,      // Hauteur par défaut en pixels
        animationDuration: 750,  // ms
        colors: {
            primary: '#667eea',
            secondary: '#00d4ff',
            success: '#28a745',
            warning: '#ffc107',
            danger: '#dc3545',
            info: '#17a2b8'
        }
    },

    // Paramètres d'analyse
    analytics: {
        anomalyThreshold: 2,     // Seuils en écarts-types
        predictionPeriods: 5,    // Nombre de périodes pour les prédictions
        trendMinData: 2,         // Minimum d'entrées pour analyse de tendance
        predictionMinData: 5     // Minimum d'entrées pour les prédictions
    },

    // Catégories prédéfinies
    categories: [
        {
            value: 'Éclairage',
            label: '💡 Éclairage',
            color: '#ffc107',
            tips: [
                'Utiliser des ampoules LED',
                'Installer des détecteurs de mouvement',
                'Maximiser la lumière naturelle'
            ]
        },
        {
            value: 'Climatisation',
            label: '❄️ Climatisation',
            color: '#17a2b8',
            tips: [
                'Régler à 24°C minimum',
                'Maintenir les filtres propres',
                'Isoler les espaces climatisés'
            ]
        },
        {
            value: 'Production',
            label: '🏭 Production/Usines',
            color: '#667eea',
            tips: [
                'Optimiser les horaires de production',
                'Maintenance préventive des équipements',
                'Récupération de chaleur'
            ]
        },
        {
            value: 'Résidentiel',
            label: '🏠 Résidentiel',
            color: '#28a745',
            tips: [
                'Éteindre les appareils en veille',
                'Utiliser des électroménagers efficaces',
                'Sensibiliser aux éco-gestes'
            ]
        },
        {
            value: 'Autre',
            label: '📋 Autre',
            color: '#6c757d',
            tips: [
                'Identifier la consommation',
                'Mesurer régulièrement',
                'Chercher des alternatives'
            ]
        }
    ],

    // Messages et textes
    messages: {
        success: {
            dataAdded: '✓ Données ajoutées avec succès!',
            dataDeleted: '✓ Données supprimées!',
            dataExported: 'Données exportées avec succès!',
            pdfGenerated: 'PDF téléchargé avec succès!'
        },
        warning: {
            highConsumption: '⚠️ Attention: Consommation moyenne élevée! Optimisez votre consommation.',
            confirmDelete: 'Êtes-vous sûr de vouloir supprimer cette entrée?',
            confirmClearAll: 'Êtes-vous sûr de vouloir supprimer toutes les données? Cette action est irréversible.',
            fillRequired: 'Veuillez remplir tous les champs obligatoires',
            invalidConsumption: 'La consommation doit être supérieure à 0'
        },
        error: {
            saveError: 'Erreur lors de la sauvegarde des données',
            loadError: 'Erreur lors du chargement des données',
            pdfError: 'Erreur lors de la génération du PDF'
        },
        info: {
            noData: 'Aucune donnée disponible',
            insufficientData: 'Pas assez de données pour cette analyse',
            loading: 'Chargement en cours...'
        }
    },

    // Recommandations par défaut
    defaultRecommendations: [
        {
            icon: '💡',
            text: 'Éteindre l\'éclairage inutilisé',
            savings: '~15%'
        },
        {
            icon: '❄️',
            text: 'Régler la climatisation à 24°C minimum',
            savings: '~10%'
        },
        {
            icon: '🔧',
            text: 'Maintenir la maintenance des équipements',
            savings: '~8%'
        },
        {
            icon: '☀️',
            text: 'Utiliser l\'énergie solaire en journée',
            savings: '~25%'
        },
        {
            icon: '⏰',
            text: 'Éviter les pics de consommation simultanée',
            savings: '~12%'
        }
    ],

    // Formats de date et nombre
    formats: {
        date: 'fr-FR',
        currency: 'fr-FR',
        decimal: 1,              // Nombre de décimales
        dateDisplay: 'DD/MM/YYYY'
    },

    // Limites et validations
    validation: {
        minConsumption: 0.1,     // kWh minimum
        maxConsumption: 10000,   // kWh maximum
        maxNoteLength: 200,      // Caractères maximum pour les notes
        dateRange: {
            minYear: 2020,
            maxYear: 2030
        }
    },

    // Performance et optimisation
    performance: {
        chartUpdateDelay: 100,    // Délai avant mise à jour des graphiques
        debounceDelay: 300,       // Délai pour debouncing des inputs
        cacheTimeout: 300000,     // 5 minutes en millisecondes
        maxHistoryEntries: 50     // Entrées visibles dans l'historique
    },

    // URLs et liens externes
    external: {
        documentation: '#',
        support: '#',
        feedback: '#',
        updates: '#'
    },

    // Mode développement
    development: {
        debug: false,            // Logs de debug
        mockData: false,         // Utiliser des données de test
        apiUrl: null             // URL d'API pour la version cloud
    }
};

// Fonction utilitaire pour obtenir une configuration
window.getConfig = function(path, defaultValue = null) {
    const pathArray = path.split('.');
    let current = window.EnergyConfig;
    
    for (const key of pathArray) {
        if (current && typeof current === 'object' && key in current) {
            current = current[key];
        } else {
            return defaultValue;
        }
    }
    
    return current;
};

// Fonction pour mettre à jour la configuration
window.updateConfig = function(path, value) {
    const pathArray = path.split('.');
    const lastKey = pathArray.pop();
    let current = window.EnergyConfig;
    
    for (const key of pathArray) {
        if (!(key in current)) {
            current[key] = {};
        }
        current = current[key];
    }
    
    current[lastKey] = value;
    
    // Sauvegarder en localStorage si autoSave est activé
    if (getConfig('app.autoSave', true)) {
        try {
            localStorage.setItem('energyConfig', JSON.stringify(window.EnergyConfig));
        } catch (error) {
            console.warn('Impossible de sauvegarder la configuration:', error);
        }
    }
};

// Charger la configuration personnalisée depuis localStorage au démarrage
document.addEventListener('DOMContentLoaded', () => {
    try {
        const savedConfig = localStorage.getItem('energyConfig');
        if (savedConfig) {
            const parsed = JSON.parse(savedConfig);
            // Fusionner avec la configuration par défaut
            window.EnergyConfig = { ...window.EnergyConfig, ...parsed };
        }
    } catch (error) {
        console.warn('Impossible de charger la configuration sauvegardée:', error);
    }
});

console.log('✅ Configuration EnergyTrack chargée');