document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       Theme Toggler & Local Storage
       ========================================================================== */
    const themeToggleBtn = document.getElementById('theme-toggle');
    const body = document.body;

    // Load initial theme state
    const savedTheme = localStorage.getItem('theme') || 'dark-theme';
    body.className = savedTheme;

    themeToggleBtn.addEventListener('click', () => {
        if (body.classList.contains('dark-theme')) {
            body.classList.replace('dark-theme', 'light-theme');
            localStorage.setItem('theme', 'light-theme');
        } else {
            body.classList.replace('light-theme', 'dark-theme');
            localStorage.setItem('theme', 'dark-theme');
        }
    });

    /* ==========================================================================
       Mobile Navigation Menu
       ========================================================================== */
    const mobileToggleBtn = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    const toggleMenu = () => {
        navMenu.classList.toggle('active');
        mobileToggleBtn.classList.toggle('active');
        // Toggle body scroll locking
        body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    };

    mobileToggleBtn.addEventListener('click', toggleMenu);

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                toggleMenu();
            }
        });
    });

    /* ==========================================================================
       Scroll Reveal & Nav Active Class Synchronization
       ========================================================================== */
    const sections = document.querySelectorAll('section');
    const revealElements = document.querySelectorAll('.scroll-reveal');

    // Reveal options
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
            }
        });
    }, { threshold: 0.15 });

    revealElements.forEach(el => revealObserver.observe(el));

    // Nav Active Observer
    const navActiveObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const currentId = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${currentId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, { threshold: 0.5, rootMargin: '-10% 0px -40% 0px' });

    sections.forEach(sec => navActiveObserver.observe(sec));

    /* ==========================================================================
       Playground / Tab Navigation
       ========================================================================== */
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            // Toggle active buttons
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Toggle active contents
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.getAttribute('id') === targetTab) {
                    content.classList.add('active');
                }
            });

            // If Neural Network tab is selected, trigger resize/redraw
            if (targetTab === 'nn-tab') {
                initCanvas();
            }
        });
    });

    /* ==========================================================================
       AI Playground Feature 1: Neural Network Canvas Visualizer
       ========================================================================== */
    const canvas = document.getElementById('nn-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const trainBtn = document.getElementById('btn-nn-train');
    const resetBtn = document.getElementById('btn-nn-reset');
    const speedInput = document.getElementById('nn-speed');
    const epochLabel = document.getElementById('nn-epoch');
    const lossLabel = document.getElementById('nn-loss');
    const accLabel = document.getElementById('nn-accuracy');

    // Architecture parameters
    const layerSizes = [3, 4, 1];
    let nodes = [];
    let weights = [];
    let pulseParticles = [];
    let isTraining = false;
    let currentEpoch = 0;
    let currentLoss = 0.4500;
    let currentAcc = 54.2;
    let animationFrameId = null;

    function initCanvas() {
        // Clear nodes list
        nodes = [];
        weights = [];
        pulseParticles = [];
        
        const width = canvas.width;
        const height = canvas.height;

        // Space columns evenly
        const colWidth = width / (layerSizes.length + 1);

        for (let l = 0; l < layerSizes.length; l++) {
            const size = layerSizes[l];
            const colX = colWidth * (l + 1);
            const rowHeight = height / (size + 1);

            const layerNodes = [];
            for (let n = 0; n < size; n++) {
                layerNodes.push({
                    x: colX,
                    y: rowHeight * (n + 1),
                    activation: Math.random() * 0.8 + 0.1,
                    size: 14 - (l === 2 ? 2 : 0) // size logic
                });
            }
            nodes.push(layerNodes);
        }

        // Initialize connection weights
        for (let l = 0; l < layerSizes.length - 1; l++) {
            const layerWeights = [];
            for (let i = 0; i < layerSizes[l]; i++) {
                const nodeWeights = [];
                for (let j = 0; j < layerSizes[l + 1]; j++) {
                    nodeWeights.push(Math.random() * 2 - 1); // Random weights between -1 and 1
                }
                layerWeights.push(nodeWeights);
            }
            weights.push(layerWeights);
        }
    }

    function drawNetwork() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // 1. Draw Connection Lines
        for (let l = 0; l < layerSizes.length - 1; l++) {
            const currentLayer = nodes[l];
            const nextLayer = nodes[l + 1];

            for (let i = 0; i < currentLayer.length; i++) {
                for (let j = 0; j < nextLayer.length; j++) {
                    const weightVal = weights[l][i][j];
                    const alpha = Math.abs(weightVal) * 0.5 + 0.1;
                    
                    // Connection colors: blue positive, red negative
                    ctx.strokeStyle = weightVal > 0 
                        ? `rgba(99, 102, 241, ${alpha})`
                        : `rgba(239, 68, 68, ${alpha})`;
                    
                    ctx.lineWidth = Math.max(0.5, Math.abs(weightVal) * 3);
                    ctx.beginPath();
                    ctx.moveTo(currentLayer[i].x, currentLayer[i].y);
                    ctx.lineTo(nextLayer[j].x, nextLayer[j].y);
                    ctx.stroke();
                }
            }
        }

        // 2. Draw Pulse Particles along connection paths
        if (isTraining) {
            for (let p = pulseParticles.length - 1; p >= 0; p--) {
                const particle = pulseParticles[p];
                particle.progress += 0.02 * parseInt(speedInput.value);

                if (particle.progress >= 1.0) {
                    // Feedforward step completed: activate downstream node
                    if (nodes[particle.targetLayer] && nodes[particle.targetLayer][particle.targetIndex]) {
                        nodes[particle.targetLayer][particle.targetIndex].activation = Math.min(1.0, Math.random() * 0.4 + 0.6);
                    }
                    pulseParticles.splice(p, 1);
                    continue;
                }

                // Interpolate coordinate positions
                const start = nodes[particle.startLayer][particle.startIndex];
                const end = nodes[particle.targetLayer][particle.targetIndex];
                const px = start.x + (end.x - start.x) * particle.progress;
                const py = start.y + (end.y - start.y) * particle.progress;

                ctx.fillStyle = '#67e8f9';
                ctx.beginPath();
                ctx.arc(px, py, 4, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // 3. Draw Nodes
        for (let l = 0; l < nodes.length; l++) {
            for (let n = 0; n < nodes[l].length; n++) {
                const node = nodes[l][n];
                
                // Outer Ring Glow based on activation
                ctx.fillStyle = `rgba(99, 102, 241, ${node.activation * 0.25})`;
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.size + 6, 0, Math.PI * 2);
                ctx.fill();

                // Core Node representation
                ctx.fillStyle = body.classList.contains('dark-theme') ? '#1e293b' : '#ffffff';
                ctx.strokeStyle = `rgba(99, 102, 241, ${node.activation})`;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                // Small center point
                ctx.fillStyle = varColor('--accent');
                ctx.beginPath();
                ctx.arc(node.x, node.y, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    function varColor(cssVarName) {
        return getComputedStyle(document.documentElement).getPropertyValue(cssVarName).trim() || '#6366f1';
    }

    function updateSimulationData() {
        if (!isTraining) return;

        currentEpoch++;
        currentLoss = Math.max(0.0028, currentLoss * 0.85 - 0.0005);
        currentAcc = Math.min(99.9, currentAcc + (100 - currentAcc) * 0.18);

        epochLabel.textContent = currentEpoch;
        lossLabel.textContent = currentLoss.toFixed(4);
        accLabel.textContent = currentAcc.toFixed(1) + '%';

        // Slowly randomize weights to simulate adaptation
        for (let l = 0; l < weights.length; l++) {
            for (let i = 0; i < weights[l].length; i++) {
                for (let j = 0; j < weights[l][i].length; j++) {
                    weights[l][i][j] += (Math.random() - 0.5) * 0.25;
                    // Clamp weights
                    weights[l][i][j] = Math.max(-2.5, Math.min(2.5, weights[l][i][j]));
                }
            }
        }

        // Spawn pulse wave particles
        for (let i = 0; i < layerSizes[0]; i++) {
            for (let j = 0; j < layerSizes[1]; j++) {
                pulseParticles.push({
                    startLayer: 0,
                    startIndex: i,
                    targetLayer: 1,
                    targetIndex: j,
                    progress: 0
                });
            }
        }

        // Forward propagation to second layers trigger next layer visual triggers
        setTimeout(() => {
            if (!isTraining) return;
            for (let i = 0; i < layerSizes[1]; i++) {
                for (let j = 0; j < layerSizes[2]; j++) {
                    pulseParticles.push({
                        startLayer: 1,
                        startIndex: i,
                        targetLayer: 2,
                        targetIndex: j,
                        progress: 0
                    });
                }
            }
        }, 300);
    }

    function nnTick() {
        drawNetwork();
        if (isTraining) {
            animationFrameId = requestAnimationFrame(nnTick);
        }
    }

    let simulatorInterval = null;
    trainBtn.addEventListener('click', () => {
        if (isTraining) {
            // Pause
            isTraining = false;
            trainBtn.innerHTML = '<i class="fa-solid fa-play"></i> Train Epoch';
            clearInterval(simulatorInterval);
            cancelAnimationFrame(animationFrameId);
        } else {
            // Start Training
            isTraining = true;
            trainBtn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
            nnTick();
            // Trigger epoch data steps
            simulatorInterval = setInterval(updateSimulationData, 1200);
        }
    });

    resetBtn.addEventListener('click', () => {
        isTraining = false;
        clearInterval(simulatorInterval);
        cancelAnimationFrame(animationFrameId);
        trainBtn.innerHTML = '<i class="fa-solid fa-play"></i> Train Epoch';
        currentEpoch = 0;
        currentLoss = 0.4500;
        currentAcc = 54.2;
        epochLabel.textContent = '0';
        lossLabel.textContent = '0.4500';
        accLabel.textContent = '54.2%';
        initCanvas();
        drawNetwork();
    });

    // Run first initialization
    initCanvas();
    drawNetwork();

    /* ==========================================================================
       AI Playground Feature 2: Sentiment Analyzer Sandbox
       ========================================================================== */
    const sentimentInput = document.getElementById('sentiment-input');
    const needle = document.getElementById('gauge-needle');
    const label = document.getElementById('sentiment-label');
    const toneText = document.getElementById('detected-tone');
    const scoreText = document.getElementById('nlp-score');
    const charCurrent = document.getElementById('char-current');

    // Sentiment Lexicon Dictionary
    const lexicons = {
        // Positive words
        love: 2, amazing: 2, beautiful: 2, intelligent: 2.5, smart: 2, great: 1.5,
        good: 1, best: 2, happy: 1.5, awesome: 2.2, perfect: 2.5, learn: 1,
        passion: 1.5, passionate: 1.8, support: 1, helpful: 1.2, achieve: 1.5,
        innovate: 1.6, innovation: 1.6, nice: 1, excellent: 2, clean: 1,
        creative: 1.5, success: 2, dynamic: 1.2, excited: 1.5, modern: 1,
        // Negative words
        bad: -1.5, hate: -2.2, terrible: -2.5, hard: -0.8, fail: -1.8,
        boring: -1.5, worst: -2.5, error: -1.2, lost: -1, broke: -1.2,
        bug: -1, bugged: -1.2, slow: -1, painful: -1.8, sad: -1.5,
        poor: -1.2, horrible: -2.5, fake: -1.5, rough: -0.8,
        // Modifiers / Intensifiers
        very: 1.5, really: 1.5, extremely: 2, absolutely: 2, completely: 1.8
    };

    sentimentInput.addEventListener('input', (e) => {
        const text = e.target.value;
        charCurrent.textContent = text.length;
        analyzeSentiment(text);
    });

    function analyzeSentiment(text) {
        if (!text || text.trim() === '') {
            needle.style.left = '50%';
            label.textContent = 'Neutral';
            label.style.color = 'inherit';
            toneText.textContent = 'Neutral';
            scoreText.textContent = '0.0';
            return;
        }

        // Tokenize words
        const words = text.toLowerCase()
            .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "")
            .split(/\s+/);

        let finalScore = 0;
        let modifier = 1;

        for (let i = 0; i < words.length; i++) {
            const word = words[i];

            if (lexicons[word]) {
                if (lexicons[word] > 0 && word === 'very' || word === 'really' || word === 'extremely' || word === 'absolutely' || word === 'completely') {
                    // It's an intensifier
                    modifier = lexicons[word];
                } else {
                    // Score with potential preceding modifier multiplication
                    finalScore += lexicons[word] * modifier;
                    modifier = 1; // Reset modifier
                }
            }
        }

        // Limit the scale of score relative to word counts
        const scoreNormalized = Math.max(-3, Math.min(3, finalScore)) / 3.0; // Normalized between -1 and 1

        // Map score to percentage (gauge runs from 5% to 95%)
        const percentage = 50 + (scoreNormalized * 45);
        needle.style.left = `${percentage}%`;

        // Classification
        let sentimentClass = 'Neutral';
        let color = 'inherit';

        if (scoreNormalized > 0.15) {
            sentimentClass = 'Positive';
            color = '#10b981';
        } else if (scoreNormalized < -0.15) {
            sentimentClass = 'Negative';
            color = '#ef4444';
        }

        label.textContent = sentimentClass;
        label.style.color = color;
        toneText.textContent = sentimentClass;
        toneText.style.color = color;
        scoreText.textContent = scoreNormalized.toFixed(2);
    }

    /* ==========================================================================
       AI Playground Feature 3: AI Portfolio Assistant Chatbot
       ========================================================================== */
    const chatBody = document.getElementById('chat-body');
    const chatInput = document.getElementById('chat-input');
    const chatSendBtn = document.getElementById('chat-send');
    const replyChips = document.querySelectorAll('.reply-chip');

    // Simple knowledge mapping database
    const assistantDataset = [
        {
            keywords: ['study', 'university', 'reva', 'education', 'degree', 'college', 'btech'],
            answer: 'B A Haveesh is currently pursuing his Bachelor of Technology (BTech) in Artificial Intelligence at REVA University in Bengaluru, Karnataka, India. He will be graduating in the class of 2029.'
        },
        {
            keywords: ['certifications', 'certification', 'certificate', 'intro'],
            answer: 'Haveesh holds a verified certification in "Introduction To Artificial Intelligence", demonstrating foundational knowledge in search frameworks, heuristic modeling, and basic neural architectures.'
        },
        {
            keywords: ['skills', 'skill', 'python', 'languages', 'databases', 'stack', 'tensor', 'coding'],
            answer: 'His skill set includes: Python, TensorFlow, NumPy, Pandas, JavaScript, HTML5/CSS3, SQL databases, Git & GitHub, as well as foundational understanding of Neural Networks and Machine Learning.'
        },
        {
            keywords: ['contact', 'email', 'linkedin', 'reach', 'social', 'address'],
            answer: 'You can reach Haveesh via email at haveesh1213@gmail.com, or check out his professional profile on LinkedIn at linkedin.com/in/haveesh2599.'
        },
        {
            keywords: ['projects', 'project', 'portfolio', 'showcase', 'experience'],
            answer: 'This portfolio website highlights interactive concepts: a canvas-based Neural Network simulation, a lexical NLP Sentiment Sandbox, and myself, this rule-based assistant!'
        },
        {
            keywords: ['hello', 'hi', 'hey', 'greetings', 'assistant'],
            answer: 'Hello! I am Haveesh\'s AI assistant. Ask me questions about his academic studies, certification details, or core skill parameters!'
        }
    ];

    function appendMessage(sender, text) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `chat-msg ${sender === 'user' ? 'user-msg' : 'bot-msg'}`;
        msgDiv.textContent = text;
        chatBody.appendChild(msgDiv);
        chatBody.scrollTop = chatBody.scrollHeight;
        return msgDiv;
    }

    function processBotAnswer(userQuery) {
        const queryLower = userQuery.toLowerCase().trim();
        let bestAnswer = '';

        // Search in database
        for (const item of assistantDataset) {
            const match = item.keywords.some(kw => queryLower.includes(kw));
            if (match) {
                bestAnswer = item.answer;
                break;
            }
        }

        // Fallback default answer
        if (!bestAnswer) {
            bestAnswer = "I'm a lightweight rule-based assistant trained specifically on Haveesh's resume. For details beyond education, skills, and certifications, you can connect directly with Haveesh at haveesh1213@gmail.com!";
        }

        // Append temporary typing indicator
        const typingIndicator = appendMessage('bot', '...');

        // Mock typing network delay
        setTimeout(() => {
            typingIndicator.textContent = bestAnswer;
            chatBody.scrollTop = chatBody.scrollHeight;
        }, 800);
    }

    function handleMessageSend() {
        const msg = chatInput.value.trim();
        if (msg === '') return;

        appendMessage('user', msg);
        chatInput.value = '';
        processBotAnswer(msg);
    }

    chatSendBtn.addEventListener('click', handleMessageSend);
    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            handleMessageSend();
        }
    });

    replyChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const question = chip.getAttribute('data-question');
            appendMessage('user', question);
            processBotAnswer(question);
        });
    });

    /* ==========================================================================
       Contact Form Handling & Validation
       ========================================================================== */
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const successMsg = document.getElementById('form-success');
    const errorMsg = document.getElementById('form-error');

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Basic fields check
        const name = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const subject = document.getElementById('subject').value.trim();
        const message = document.getElementById('message').value.trim();

        if (name === '' || email === '' || subject === '' || message === '') {
            errorMsg.style.display = 'flex';
            setTimeout(() => errorMsg.style.display = 'none', 4000);
            return;
        }

        // Add loading state
        submitBtn.classList.add('sending');
        submitBtn.disabled = true;

        // Simulate AJAX request
        setTimeout(() => {
            submitBtn.classList.remove('sending');
            submitBtn.disabled = false;
            successMsg.style.display = 'flex';
            contactForm.reset();

            // Clear character count for sentiment analyzer if typing there
            charCurrent.textContent = '0';

            // Hide success notification after 5s
            setTimeout(() => {
                successMsg.style.display = 'none';
            }, 5000);
        }, 1500);
    });

});
