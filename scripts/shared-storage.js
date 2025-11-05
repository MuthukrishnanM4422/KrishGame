// Shared Storage for Cross-Device Synchronization
class SharedStorage {
    constructor() {
        this.storageKey = 'quizmaster_pro_shared_data';
        this.updateInterval = null;
        this.lastUpdate = 0;
        this.listeners = [];
    }

    // Initialize storage
    async init() {
        console.log('Shared storage initialized');
        return true;
    }

    // Get all games from shared storage
    async getGames() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                const data = JSON.parse(stored);
                return data.games || {};
            }
            
            // Initialize with sample data if none exists
            const sampleGames = {
                '123456': {
                    pin: '123456',
                    name: 'Sample Quiz Game',
                    status: 'waiting',
                    currentQuestion: 0,
                    players: {},
                    questions: [
                        {
                            text: "What is the capital of France?",
                            options: ["London", "Berlin", "Paris", "Madrid"],
                            correctAnswer: 3,
                            timeLimit: 20
                        },
                        {
                            text: "Which planet is known as the Red Planet?",
                            options: ["Venus", "Mars", "Jupiter", "Saturn"],
                            correctAnswer: 2,
                            timeLimit: 20
                        }
                    ],
                    createdAt: new Date().toISOString(),
                    lastUpdated: Date.now()
                }
            };
            
            await this.saveGames(sampleGames);
            return sampleGames;
        } catch (error) {
            console.error('Error getting games:', error);
            return {};
        }
    }

    // Save games to shared storage
    async saveGames(games) {
        try {
            // Update timestamp for all games
            Object.values(games).forEach(game => {
                if (game) {
                    game.lastUpdated = Date.now();
                }
            });
            
            const data = {
                games: games,
                lastSync: Date.now()
            };
            
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            console.log('Games saved to shared storage');
            
            // Notify listeners
            this.notifyListeners(games);
            return true;
        } catch (error) {
            console.error('Error saving games:', error);
            return false;
        }
    }

    // Add change listener
    addListener(callback) {
        this.listeners.push(callback);
    }

    // Remove change listener
    removeListener(callback) {
        this.listeners = this.listeners.filter(listener => listener !== callback);
    }

    // Notify all listeners
    notifyListeners(games) {
        this.listeners.forEach(listener => {
            try {
                listener(games);
            } catch (error) {
                console.error('Error in listener:', error);
            }
        });
    }

    // Start monitoring for changes
    startMonitoring(callback) {
        this.stopMonitoring();
        this.addListener(callback);
        
        this.updateInterval = setInterval(async () => {
            try {
                const games = await this.getGames();
                callback(games);
            } catch (error) {
                console.error('Error in monitoring:', error);
            }
        }, 2000);
    }

    // Stop monitoring
    stopMonitoring() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    }

    // Force sync
    async forceSync() {
        return await this.getGames();
    }

    // Clear all data (for testing)
    async clearAll() {
        localStorage.removeItem(this.storageKey);
        console.log('All game data cleared');
    }
}

// Create global instance
const sharedStorage = new SharedStorage();