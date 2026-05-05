// Smart AI Feedback System (Simulated IELTS Examiner)
class IELTSWritingChecker {
    constructor() {
        this.currentTask = 1;
        this.init();
    }

    init() {
        // Task selector buttons
        document.querySelectorAll('.task-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.task-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentTask = parseInt(btn.dataset.task);
                this.clearOutput();
            });
        });

        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabId = btn.dataset.tab;
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
                document.getElementById(tabId).classList.add('active');
            });
        });

        // Check button
        document.getElementById('checkButton').addEventListener('click', () => this.checkWriting());
    }

    clearOutput() {
        document.querySelector('#feedback .output-area').innerHTML = '<p class="placeholder">Your detailed feedback will appear here...</p>';
        document.querySelector('#scores .score-grid').innerHTML = '';
        document.querySelector('#corrections .output-area').innerHTML = '';
        document.querySelector('#tips .output-area').innerHTML = '';
    }

    async checkWriting() {
        const taskQuestion = document.getElementById('taskQuestion').value.trim();
        const userWriting = document.getElementById('userWriting').value.trim();

        if (!taskQuestion || !userWriting) {
            alert('Please provide both the task question and your writing!');
            return;
        }

        // Show loading
        const loadingDiv = document.getElementById('loading');
        const checkBtn = document.getElementById('checkButton');
        loadingDiv.classList.remove('hidden');
        checkBtn.disabled = true;

        // Simulate AI processing (in real app, this would call an API)
        setTimeout(() => {
            const feedback = this.generateFeedback(taskQuestion, userWriting);
            this.displayFeedback(feedback);
            loadingDiv.classList.add('hidden');
            checkBtn.disabled = false;
        }, 1500);
    }

    generateFeedback(question, writing) {
        const wordCount = writing.split(/\s+/).length;
        const sentences = writing.split(/[.!?]+/).filter(s => s.trim().length > 0);
        
        // Calculate band scores based on criteria
        const scores = this.calculateBandScores(writing, wordCount, sentences);
        
        // Generate corrections
        const corrections = this.findCorrections(writing);
        
        // Generate tips
        const tips = this.generateTips(scores, wordCount, this.currentTask);
        
        // Detailed feedback
        const feedback = this.generateDetailedFeedback(scores, wordCount, this.currentTask, question);
        
        return { scores, corrections, tips, feedback, wordCount };
    }

    calculateBandScores(writing, wordCount, sentences) {
        // Task Achievement
        let taskAchievement = 6.0;
        if (wordCount > 250) taskAchievement += 0.5;
        if (wordCount > 300) taskAchievement += 0.5;
        if (wordCount < 150) taskAchievement -= 1.0;
        
        // Coherence & Cohesion
        let coherence = 6.0;
        const hasParagraphs = writing.includes('\n\n') || writing.includes('  ');
        if (hasParagraphs) coherence += 0.5;
        if (sentences.length > 10) coherence += 0.5;
        
        // Lexical Resource
        let lexical = 6.0;
        const uniqueWords = new Set(writing.toLowerCase().split(/\s+/)).size;
        const lexicalDensity = uniqueWords / (writing.split(/\s+/).length || 1);
        if (lexicalDensity > 0.5) lexical += 0.5;
        
        // Grammar
        let grammar = 6.0;
        const grammarMistakes = (writing.match(/\s[a-z]/g) || []).length;
        if (grammarMistakes < 5) grammar += 0.5;
        
        // Round to nearest 0.5
        return {
            task_achievement: Math.round(taskAchievement * 2) / 2,
            coherence_cohesion: Math.round(coherence * 2) / 2,
            lexical_resource: Math.round(lexical * 2) / 2,
            grammatical_range: Math.round(grammar * 2) / 2,
            overall: Math.round(((taskAchievement + coherence + lexical + grammar) / 4) * 2) / 2
        };
    }

    findCorrections(writing) {
        const corrections = [];
        const sentences = writing.split(/[.!?]+/);
        
        // Common error patterns
        const errorPatterns = [
            { pattern: /\b(i\s+am\s+go\s+to\b)/i, correction: "I am going to", message: "Incorrect verb form" },
            { pattern: /\b(there\s+is\s+many\b)/i, correction: "There are many", message: "Subject-verb agreement" },
            { pattern: /\b(more\s+better\b)/i, correction: "better", message: "Double comparative" },
            { pattern: /\b(peoples\b)/i, correction: "people", message: "Already plural" },
            { pattern: /\b(in\s+my\s+opinion,\s+i\s+think\b)/i, correction: "In my opinion", message: "Redundancy" }
        ];
        
        sentences.forEach((sentence, idx) => {
            errorPatterns.forEach(error => {
                if (error.pattern.test(sentence)) {
                    corrections.push({
                        original: sentence.trim(),
                        correction: sentence.replace(error.pattern, error.correction).trim(),
                        message: error.message,
                        sentence: idx + 1
                    });
                }
            });
        });
        
        return corrections.slice(0, 5); // Max 5 corrections
    }

    generateDetailedFeedback(scores, wordCount, task, question) {
        let feedback = `## 📊 Writing Analysis\n\n`;
        feedback += `**Word Count:** ${wordCount} words (${wordCount >= 250 ? '✅ Good' : '⚠️ Below recommended 250 words'})\n\n`;
        
        feedback += `## 🎯 Task Achievement (Band ${scores.task_achievement})\n`;
        if (scores.task_achievement >= 7) {
            feedback += `✅ You've addressed all parts of the task well.\n`;
        } else if (scores.task_achievement >= 6) {
            feedback += `⚠️ You've addressed the task but some parts need more development.\n`;
        } else {
            feedback += `❌ The response doesn't fully address all parts of the task.\n`;
        }
        
        feedback += `\n## 🔗 Coherence & Cohesion (Band ${scores.coherence_cohesion})\n`;
        if (scores.coherence_cohesion >= 7) {
            feedback += `✅ Your essay is well-organized with clear progression.\n`;
        } else if (scores.coherence_cohesion >= 6) {
            feedback += `⚠️ Your ideas are generally clear but could be better organized.\n`;
        } else {
            feedback += `❌ The organization needs improvement. Use more paragraphing and linking words.\n`;
        }
        
        return feedback;
    }

    generateTips(scores, wordCount, task) {
        let tips = "## 💪 Actionable Tips to Improve:\n\n";
        
        if (wordCount < 250) {
            tips += "1. **Expand your writing** - Aim for 250-280 words for Task 2, 150-180 for Task 1\n";
        }
        
        if (scores.lexical_resource < 6.5) {
            tips += "2. **Use more sophisticated vocabulary** - Avoid repeating common words\n";
            tips += "3. **Learn synonyms** - 'Important' → 'crucial', 'significant', 'paramount'\n";
        }
        
        if (scores.coherence_cohesion < 6.5) {
            tips += "4. **Use paragraphing effectively** - One main idea per paragraph\n";
            tips += "5. **Add linking words** - 'However', 'Furthermore', 'In contrast'\n";
        }
        
        tips += "\n## 📚 Task-Specific Tips:\n\n";
        if (task === 1) {
            tips += "- Report key features only, not every detail\n- Use appropriate comparisons and trends language\n- Write an overview paragraph\n";
        } else {
            tips += "- Clearly state your position in introduction\n- Use specific examples to support arguments\n- Write a strong conclusion that summarizes main points\n";
        }
        
        return tips;
    }

    displayFeedback(data) {
        // Display feedback
        const feedbackDiv = document.querySelector('#feedback .output-area');
        feedbackDiv.innerHTML = `<div class="feedback-text">${this.formatText(data.feedback)}</div>`;
        
        // Display scores
        const scoresDiv = document.querySelector('#scores .score-grid');
        scoresDiv.innerHTML = `
            <div class="score-item"><span class="score-label">Task Achievement:</span><span class="score-value">${data.scores.task_achievement}</span></div>
            <div class="score-item"><span class="score-label">Coherence & Cohesion:</span><span class="score-value">${data.scores.coherence_cohesion}</span></div>
            <div class="score-item"><span class="score-label">Lexical Resource:</span><span class="score-value">${data.scores.lexical_resource}</span></div>
            <div class="score-item"><span class="score-label">Grammar & Accuracy:</span><span class="score-value">${data.scores.grammatical_range}</span></div>
            <div class="score-item" style="background:#667eea;color:white;"><span class="score-label">OVERALL BAND:</span><span class="score-value">${data.scores.overall}</span></div>
            <div class="score-item"><span class="score-label">Word Count:</span><span class="score-value">${data.wordCount} words</span></div>
        `;
        
        // Display corrections
        let correctionsHtml = '';
        if (data.corrections.length === 0) {
            correctionsHtml = '<p class="placeholder">✅ No major errors found! Great job!</p>';
        } else {
            data.corrections.forEach(corr => {
                correctionsHtml += `
                    <div class="correction-item">
                        <strong>Sentence ${corr.sentence}:</strong><br>
                        ❌ ${corr.original}<br>
                        ✅ ${corr.correction}<br>
                        <small>💡 ${corr.message}</small>
                    </div>
                `;
            });
        }
        document.querySelector('#corrections .output-area').innerHTML = correctionsHtml;
        
        // Display tips
        document.querySelector('#tips .output-area').innerHTML = `<div class="feedback-text">${this.formatText(data.tips)}</div>`;
    }

    formatText(text) {
        return text.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    }
}

// Initialize the app
const app = new IELTSWritingChecker();