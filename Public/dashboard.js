// dashboard.js - FinZen Dashboard

class Dashboard {
    constructor() {
        this.isAuthenticated = false;
        this.currentUser = null;
        this.budgets = {};
        this.expenses = [];
        this.savingsGoals = [];
        this.tips = [];
        this.init();
    }

    async init() {
        // Check if user is logged in
        await this.checkAuth();
        
        if (!this.isAuthenticated) {
            window.location.href = 'login.html';
            return;
        }
        
        // Set current date
        this.setCurrentDate();
        
        // Load all dashboard data
        await this.loadAllData();
        
    }

    async checkAuth() {
        try {
            const response = await fetch('/api/session');
            const data = await response.json();
            if (data.loggedIn) {
                this.isAuthenticated = true;
                this.currentUser = data.user;
                this.updateWelcomeMessage(data.user.name || data.user.email);
            } else {
                this.isAuthenticated = false;
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            this.isAuthenticated = false;
        }
    }

    updateWelcomeMessage(name) {
        const welcomeSpan = document.getElementById('welcomeName');
        if (welcomeSpan && name) {
            const firstName = name.split(' ')[0];
            welcomeSpan.textContent = firstName;
        }
    }

    setCurrentDate() {
        const dateElement = document.getElementById('currentDate');
        if (dateElement) {
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            dateElement.textContent = new Date().toLocaleDateString('en-US', options);
        }
    }

    async loadAllData() {
        try {
            await Promise.all([
                this.loadBudgetData(),
                this.loadSavingsGoals(),
                this.loadTips()
            ]);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        }
    }

    async loadBudgetData() {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user) return;
            const response = await fetch(`/api/budget/${user.id}`);
            if (response.ok) {
                const data = await response.json();
                this.budgets = data.budgets || {};
                this.expenses = data.expenses || [];
            }
            this.updateBudgetWidget();
        } catch (error) {
            console.error('Error loading budget data:', error);
            this.showSampleBudgetData();
        }
    }

    async loadSavingsGoals() {
        try {
            const response = await fetch('/api/goals', {
                method: 'GET',
                credentials: 'include'
            });
            
            if (response.ok) {
                this.savingsGoals = await response.json();
                this.updateSavingsWidget();
                this.updateStatsCards();
            } else {
                this.showEmptySavingsState();
            }
        } catch (error) {
            console.error('Error loading savings goals:', error);
            this.showSampleSavingsData();
        }
    }

    async loadTips() {
        try {
            const response = await fetch('/api/tips', {
                method: 'GET',
                credentials: 'include'
            });
            
            if (response.ok) {
                const allTips = await response.json();
                // Get 3 most recent tips
                this.tips = Array.isArray(allTips) ? allTips.slice(0, 3) : [];
                this.updateTipsWidget();
            } else {
                this.showEmptyTipsState();
            }
        } catch (error) {
            console.error('Error loading tips:', error);
            this.showSampleTipsData();
        }
    }

    updateBudgetWidget() {
        // Calculate totals
        const totalBudget = Object.values(this.budgets).reduce((sum, val) => sum + (val || 0), 0);
        const totalSpent = this.expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
        const remaining = totalBudget - totalSpent;
        const percentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
        
        // Update DOM
        document.getElementById('budgetLimit').textContent = `RM ${totalBudget.toFixed(2)}`;
        document.getElementById('currentSpending').textContent = `RM ${totalSpent.toFixed(2)}`;
        document.getElementById('remainingBudget').textContent = `RM ${Math.max(0, remaining).toFixed(2)}`;
        document.getElementById('budgetProgressFill').style.width = `${Math.min(percentage, 100)}%`;
        document.getElementById('budgetPercentage').textContent = `${percentage.toFixed(1)}%`;
        
        // Update stats cards
        document.getElementById('totalBudget').textContent = `RM ${totalBudget.toFixed(2)}`;
        document.getElementById('totalSpent').textContent = `RM ${totalSpent.toFixed(2)}`;
        
        // Update status message
        const statusDiv = document.getElementById('budgetStatus');
        if (percentage >= 100) {
            statusDiv.className = 'budget-status danger';
            statusDiv.innerHTML = `<i class="bi bi-exclamation-triangle-fill"></i><span>Warning! You've exceeded your budget!</span>`;
        } else if (percentage >= 80) {
            statusDiv.className = 'budget-status warning';
            statusDiv.innerHTML = `<i class="bi bi-graph-up"></i><span>Careful! You're close to your budget limit.</span>`;
        } else {
            statusDiv.className = 'budget-status success';
            statusDiv.innerHTML = `<i class="bi bi-check-circle-fill"></i><span>Great job! You're within your budget.</span>`;
        }
    }

    updateSavingsWidget() {
        const container = document.getElementById('savingsGoalsList');
        
        if (!this.savingsGoals || this.savingsGoals.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="bi bi-piggy-bank"></i>
                    <p>No savings goals yet</p>
                    <a href="savings.html" class="btn-sm-moss">Create Your First Goal</a>
                </div>
            `;
            return;
        }
        
        // Show only top 3 goals or all if less than 3
        const displayGoals = this.savingsGoals.slice(0, 3);
        let html = '';
        
        displayGoals.forEach(goal => {
            const progress = (goal.saved / goal.target) * 100;
            const isCompleted = progress >= 100;
            
            html += `
                <div class="savings-goal-item">
                    <div class="goal-info">
                        <div class="goal-name">${this.escapeHtml(goal.name)} ${isCompleted ? '✓' : ''}</div>
                        <div class="goal-target">RM ${goal.saved.toFixed(2)} / RM ${goal.target.toFixed(2)}</div>
                    </div>
                    <div class="goal-progress">
                        <div class="goal-progress-bar">
                            <div class="goal-progress-fill" style="width: ${Math.min(progress, 100)}%"></div>
                        </div>
                        <div class="goal-stats">
                            <span>${progress.toFixed(1)}% Complete</span>
                            <span>RM ${Math.max(0, goal.target - goal.saved).toFixed(2)} to go</span>
                        </div>
                    </div>
                </div>
            `;
        });
        
        // Update total saved for stats card
        const totalSaved = this.savingsGoals.reduce((sum, goal) => sum + (goal.saved || 0), 0);
        document.getElementById('totalSaved').textContent = `RM ${totalSaved.toFixed(2)}`;
        
        // Count active goals (not completed)
        const activeGoalsCount = this.savingsGoals.filter(g => g.saved < g.target).length;
        document.getElementById('activeGoals').textContent = activeGoalsCount;
        
        container.innerHTML = html;
    }

    updateTipsWidget() {
        const container = document.getElementById('recentTipsList');
        
        if (!this.tips || this.tips.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="bi bi-lightbulb"></i>
                    <p>No tips available yet</p>
                    <a href="tips.html" class="btn-sm-moss">Explore Tips</a>
                </div>
            `;
            return;
        }
        
        let html = '';
        this.tips.forEach(tip => {
            html += `
                <div class="tip-item">
                    <div class="tip-title">${this.escapeHtml(tip.title || 'Financial Insight')}</div>
                    <div class="tip-content">${this.escapeHtml(tip.content || tip.description || '')}</div>
                    <div class="tip-meta">
                        <span><i class="bi bi-tag"></i> ${this.escapeHtml(tip.category || 'General')}</span>
                        <span><i class="bi bi-heart"></i> Save</span>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    }

    updateStatsCards() {
        // Stats cards are updated within the respective widgets
        // This is just a safety net
        const totalBudget = Object.values(this.budgets).reduce((sum, val) => sum + (val || 0), 0);
        const totalSpent = this.expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
        const totalSaved = this.savingsGoals.reduce((sum, goal) => sum + (goal.saved || 0), 0);
        const activeGoals = this.savingsGoals.filter(g => g.saved < g.target).length;
        
        document.getElementById('totalBudget').textContent = `RM ${totalBudget.toFixed(2)}`;
        document.getElementById('totalSpent').textContent = `RM ${totalSpent.toFixed(2)}`;
        document.getElementById('totalSaved').textContent = `RM ${totalSaved.toFixed(2)}`;
        document.getElementById('activeGoals').textContent = activeGoals;
    }

    // Sample data methods for demo when no data exists
    showSampleBudgetData() {
        this.budgets = { Food: 500, Transport: 200, Shopping: 300, Bills: 400, Entertainment: 200 };
        this.expenses = [
            { id: 1, title: "Groceries", category: "Food", amount: 120 },
            { id: 2, title: "Bus Pass", category: "Transport", amount: 50 },
            { id: 3, title: "Netflix", category: "Entertainment", amount: 45 }
        ];
        this.updateBudgetWidget();
    }

    showEmptySavingsState() {
        const container = document.getElementById('savingsGoalsList');
        container.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-piggy-bank"></i>
                <p>No savings goals yet</p>
                <a href="savings.html" class="btn-sm-moss">Create Your First Goal</a>
            </div>
        `;
    }

    showSampleSavingsData() {
        this.savingsGoals = [
            { id: 1, name: "Emergency Fund", target: 10000, saved: 4500 },
            { id: 2, name: "Vacation Fund", target: 3000, saved: 1200 },
            { id: 3, name: "New Laptop", target: 5000, saved: 800 }
        ];
        this.updateSavingsWidget();
    }

    showEmptyTipsState() {
        const container = document.getElementById('recentTipsList');
        container.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-lightbulb"></i>
                <p>No tips available yet</p>
                <a href="tips.html" class="btn-sm-moss">Explore Tips</a>
            </div>
        `;
    }

    showSampleTipsData() {
        this.tips = [
            { id: 1, title: "50/30/20 Rule", content: "Allocate 50% to needs, 30% to wants, and 20% to savings.", category: "Budgeting" },
            { id: 2, title: "Track Your Expenses", content: "Use apps to monitor where your money goes each month.", category: "Spending" },
            { id: 3, title: "Build Emergency Fund", content: "Save 3-6 months of living expenses for emergencies.", category: "Saving" }
        ];
        this.updateTipsWidget();
    }



    escapeHtml(str) {
        if (!str) return '';
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
}

// Initialize dashboard when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new Dashboard();
});