document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link');
    
    const toggleMenu = () => {
        menuToggle.classList.toggle('active');
        mobileMenu.classList.toggle('active');
        document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : 'auto';
    };

    menuToggle.addEventListener('click', toggleMenu);
    
    mobileLinks.forEach(link => {
        link.addEventListener('click', toggleMenu);
    });

    // Navbar Scroll Effect
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.add('scrolled'); // keep on a small background or remove
            if(window.scrollY < 5) navbar.classList.remove('scrolled');
        }
    });

    // Intersection Observer for Scroll Animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Optional: Stop observing once faded in to keep it visible
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const fadeElements = document.querySelectorAll('.fade-in-up');
    fadeElements.forEach(el => {
        observer.observe(el);
    });
    
    // Active Nav Link highlight on Scroll
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a');
    
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - sectionHeight / 3)) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });

    // -------------------------------------------------------------
    // Generic Navigation "Wait Overlay" Logic
    // -------------------------------------------------------------
    const waitOverlay = document.getElementById('wait-overlay');
    const allNavLinks = document.querySelectorAll('.nav-links a, .mobile-link, .hero-cta a');

    allNavLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            // Exclude the creativity link (has its own Shhh overlay) or external links
            if (link.classList.contains('creativity-link') || link.getAttribute('target') === '_blank') return;
            
            e.preventDefault();
            const targetId = link.getAttribute('href');
            
            // Show Wait Overlay
            waitOverlay.classList.remove('hidden');
            document.body.style.overflow = 'hidden'; // lock scroll

            // Dismiss and scroll after a short funny delay
            setTimeout(() => {
                waitOverlay.classList.add('hidden');
                document.body.style.overflow = 'auto'; // unlock scroll
                
                // Navigate
                if (targetId && targetId.startsWith('#')) {
                    const targetSection = document.querySelector(targetId);
                    if (targetSection) {
                        const yOffset = -80;
                        const y = targetSection.getBoundingClientRect().top + window.pageYOffset + yOffset;
                        window.scrollTo({top: y, behavior: 'smooth'});
                    }
                }
            }, 2500); // 2.5 seconds wait
        });
    });

    // -------------------------------------------------------------
    // Canvas Background: Falling Stars
    // -------------------------------------------------------------
    const bgCanvas = document.getElementById('bg-canvas');
    if (bgCanvas) {
        const bgCtx = bgCanvas.getContext('2d');
        let bgWidth = bgCanvas.width = window.innerWidth;
        let bgHeight = bgCanvas.height = window.innerHeight;
        let starsArray = [];

        window.addEventListener('resize', () => {
            bgWidth = bgCanvas.width = window.innerWidth;
            bgHeight = bgCanvas.height = window.innerHeight;
            initStars();
        });

        function initStars() {
            starsArray = [];
            let numStars = (bgWidth * bgHeight) / 10000; 
            for (let i = 0; i < numStars; i++) {
                starsArray.push({
                    x: Math.random() * bgWidth,
                    y: Math.random() * bgHeight,
                    radius: Math.random() * 1.5 + 0.5,
                    speed: Math.random() * 1.5 + 0.2,
                    alpha: Math.random() * 0.5 + 0.3
                });
            }
        }

        function animateStars() {
            bgCtx.clearRect(0, 0, bgWidth, bgHeight);
            starsArray.forEach(star => {
                bgCtx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
                bgCtx.beginPath();
                bgCtx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
                bgCtx.fill();
                
                // update position
                star.y += star.speed;
                if (star.y > bgHeight) {
                    star.y = 0;
                    star.x = Math.random() * bgWidth;
                }
            });
            requestAnimationFrame(animateStars);
        }
        initStars();
        animateStars();
    }


    // -------------------------------------------------------------
    // First of First Star Animation & Preloader Logic
    // -------------------------------------------------------------
    const firstStarAnim = document.getElementById('first-star-anim');
    const preloader = document.getElementById('preloader');

    if (firstStarAnim) {
        document.body.style.overflow = 'hidden';
        const canvas = document.getElementById('first-star-canvas');
        const ctx = canvas.getContext('2d');
        
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;
        
        let particles = [];
        const textPixels = [];

        const textCanvas = document.createElement('canvas');
        const textCtx = textCanvas.getContext('2d');
        textCanvas.width = width;
        textCanvas.height = height;

        // Draw "CODERS MAKE THE WORLD FASTER"
        let fontSize = Math.min(width / 18, 70);
        textCtx.fillStyle = 'white';
        textCtx.font = `bold ${fontSize}px "Outfit", sans-serif`;
        textCtx.textAlign = 'center';
        textCtx.textBaseline = 'middle';
        
        if (width < 768) {
            textCtx.fillText("CODERS MAKE", width / 2, height / 2 - fontSize * 0.7);
            textCtx.fillText("THE WORLD FASTER", width / 2, height / 2 + fontSize * 0.7);
        } else {
            textCtx.fillText("CODERS MAKE THE WORLD FASTER", width / 2, height / 2);
        }

        const imgData = textCtx.getImageData(0, 0, width, height).data;
        const step = Math.max(Math.floor(width / 180), 3);
        
        for (let y = 0; y < height; y += step) {
            for (let x = 0; x < width; x += step) {
                const alpha = imgData[((width * y) + x) * 4 + 3];
                if (alpha > 128) {
                    textPixels.push({ x: x, y: y });
                }
            }
        }

        textPixels.forEach(target => {
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                targetX: target.x,
                targetY: target.y,
                size: Math.random() * 1.5 + 0.5,
                // Add easing variables
                vx: 0,
                vy: 0,
                color: `rgba(255, 255, 255, ${Math.random() * 0.7 + 0.3})`
            });
        });

        let phase = 'converge';
        let startTime = Date.now();
        let animFrame;

        function animateStarsCombine() {
            ctx.clearRect(0, 0, width, height);
            let elapsed = Date.now() - startTime;
            let allArrived = true;

            particles.forEach(p => {
                if (phase === 'converge') {
                    let dx = p.targetX - p.x;
                    let dy = p.targetY - p.y;
                    
                    // Simple spring physics for smooth converge
                    let ax = dx * 0.005;
                    let ay = dy * 0.005;
                    p.vx += ax;
                    p.vy += ay;
                    p.vx *= 0.9; // friction
                    p.vy *= 0.9;
                    
                    p.x += p.vx;
                    p.y += p.vy;
                    
                    if (Math.abs(dx) > 2 || Math.abs(dy) > 2 || Math.abs(p.vx) > 0.5) {
                        allArrived = false;
                    }
                }
                
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            });

            if (phase === 'converge' && (allArrived || elapsed > 4500)) {
                phase = 'hold';
                setTimeout(() => {
                    firstStarAnim.classList.add('hidden');
                    setTimeout(() => {
                        cancelAnimationFrame(animFrame);
                        phase = 'done';
                        startPreloader();
                    }, 1000); // Wait for fade transition
                }, 1500); // Hold the written text for 1.5s
            }

            if (phase !== 'done') {
                animFrame = requestAnimationFrame(animateStarsCombine);
            }
        }

        // Initialize
        animateStarsCombine();

    } else {
        startPreloader();
    }

    function startPreloader() {
        if (preloader) {
            document.body.style.overflow = 'hidden';
            setTimeout(() => {
                preloader.classList.add('hidden');
                document.body.style.overflow = 'auto'; // restore scroll
            }, 4500);
        }
    }

    // -------------------------------------------------------------
    // Iron Man Easter Egg & "My Creativity" Overlay Logic
    // -------------------------------------------------------------
    const ironManCorner = document.getElementById('iron-man-corner');
    const shhhOverlay = document.getElementById('iron-man-shhh-overlay');
    const creativitySection = document.getElementById('creativity');
    const creativityLinks = document.querySelectorAll('.creativity-link');

    const corners = ['im-bottom-right', 'im-bottom-left', 'im-top-right', 'im-top-left'];
    let peeking = false;

    // Random corner peek on click anywhere (except creativity links)
    document.addEventListener('click', (e) => {
        // Don't trigger standard peek if clicking a creativity link
        if (e.target.closest('.creativity-link') || peeking) return;

        peeking = true;
        
        // Pick a random corner
        const randomCorner = corners[Math.floor(Math.random() * corners.length)];
        
        // Reset classes
        ironManCorner.className = 'iron-man-corner ' + randomCorner;
        
        // Change image based on corner location
        const peekingImg = document.getElementById('iron-man-img');
        if (randomCorner.includes('top')) {
            peekingImg.src = 'deadpool.jpg';
        } else {
            peekingImg.src = 'spiderman.jpg';
        }
        
        // Force reflow
        void ironManCorner.offsetWidth;
        
        // Slide in
        ironManCorner.classList.add('peek');
        
        // Slide out after 1.5 seconds
        setTimeout(() => {
            ironManCorner.classList.remove('peek');
            setTimeout(() => { peeking = false; }, 400); // wait for transition
        }, 1500);
    });

    // "My Creativity" Section Reveal Logic
    creativityLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Show Shhh overlay
            shhhOverlay.classList.remove('hidden');
            document.body.style.overflow = 'hidden'; // lock scroll
            
            // After 3 seconds, hide overlay, show section, and scroll to it
            setTimeout(() => {
                shhhOverlay.classList.add('hidden');
                document.body.style.overflow = 'auto'; // unlock scroll
                
                // Show the section
                creativitySection.style.display = 'block';
                
                // Force a resize event so that the mini-canvas (and any other widget) calculates its correct size
                window.dispatchEvent(new Event('resize'));
                
                // Scroll to it
                setTimeout(() => {
                    const yOffset = -80; // offset for fixed navbar
                    const y = creativitySection.getBoundingClientRect().top + window.pageYOffset + yOffset;
                    window.scrollTo({top: y, behavior: 'smooth'});
                }, 100);
                
            }, 3000);
        });
    });

    // -------------------------------------------------------------
    // Creativity Widgets Logic
    // -------------------------------------------------------------

    // 1. Mini Sketchpad (Canvas)
    const miniCanvas = document.getElementById('mini-canvas');
    const clearBtn = document.getElementById('clear-canvas');
    if (miniCanvas) {
        const miniCtx = miniCanvas.getContext('2d');
        let isDrawing = false;
        let lastX = 0;
        let lastY = 0;
        let hue = 0;

        // Resize canvas to match parent container size
        function resizeMiniCanvas() {
            const parent = miniCanvas.parentElement;
            miniCanvas.width = parent.clientWidth;
            miniCanvas.height = parent.clientHeight;
        }
        window.addEventListener('resize', resizeMiniCanvas);
        // Initial tiny delay to let CSS grids calculate properly
        setTimeout(resizeMiniCanvas, 100);

        function draw(e) {
            if (!isDrawing) return;
            const rect = miniCanvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            miniCtx.strokeStyle = `hsl(${hue}, 100%, 60%)`;
            miniCtx.lineWidth = 4;
            miniCtx.lineJoin = 'round';
            miniCtx.lineCap = 'round';

            miniCtx.beginPath();
            miniCtx.moveTo(lastX, lastY);
            miniCtx.lineTo(x, y);
            miniCtx.stroke();

            [lastX, lastY] = [x, y];
            hue++;
            if (hue >= 360) hue = 0;
        }

        miniCanvas.addEventListener('mousedown', (e) => {
            isDrawing = true;
            const rect = miniCanvas.getBoundingClientRect();
            [lastX, lastY] = [e.clientX - rect.left, e.clientY - rect.top];
        });
        miniCanvas.addEventListener('mousemove', draw);
        miniCanvas.addEventListener('mouseup', () => isDrawing = false);
        miniCanvas.addEventListener('mouseout', () => isDrawing = false);
        
        clearBtn.addEventListener('click', () => {
            miniCtx.clearRect(0, 0, miniCanvas.width, miniCanvas.height);
        });
    }

    // 2. Neon Beat Pad
    const drumPads = document.querySelectorAll('.drum-pad');
    drumPads.forEach(pad => {
        pad.addEventListener('click', function() {
            this.classList.add('active');
            
            // Randomize border color slightly for visual variety
            const colors = ['#6366f1', '#43e97b', '#FF9A9E', '#a18cd1', '#ffbd2e'];
            const randomColor = colors[Math.floor(Math.random() * colors.length)];
            this.style.boxShadow = `0 0 25px ${randomColor} inset, 0 0 20px ${randomColor}`;
            this.style.borderColor = randomColor;

            setTimeout(() => {
                this.classList.remove('active');
                this.style.boxShadow = '';
                this.style.borderColor = '';
            }, 150);
        });
    });

    // 3. Code Poetry / Terminal Auto-Typing
    const typewriterElement = document.getElementById('typewriter-text');
    if (typewriterElement) {
        const textToType = `<span style="color:#f92672">function</span> <span style="color:#a6e22e">createArt</span>() {\n  <span style="color:#f92672">const</span> canvas = <span style="color:#e6db74">'mind'</span>;\n  <span style="color:#f92672">let</span> creativity = <span style="color:#ae81ff">Infinity</span>;\n\n  <span style="color:#f92672">while</span>(creativity > <span style="color:#ae81ff">0</span>) {\n    <span style="color:#a6e22e">paint</span>(canvas, <span style="color:#e6db74">'colors'</span>);\n    <span style="color:#a6e22e">compose</span>(<span style="color:#e6db74">'music'</span>);\n    <span style="color:#a6e22e">write</span>(<span style="color:#e6db74">'code'</span>);\n  }\n}`;
        const cursorHTML = '<span class="type-cursor"></span>';
        let i = 0;
        let isTag = false;
        let tagBuffer = '';
        let currentHTML = '';
        
        function typeWriter() {
            if (i < textToType.length) {
                const char = textToType.charAt(i);
                
                // Handle HTML tags directly so we don't type out spans literally
                if (char === '<') {
                    isTag = true;
                }
                
                if (isTag) {
                    tagBuffer += char;
                    if (char === '>') {
                        isTag = false;
                        currentHTML += tagBuffer;
                        tagBuffer = '';
                    }
                } else {
                    currentHTML += char;
                }
                
                typewriterElement.innerHTML = currentHTML + cursorHTML;
                i++;
                
                // varying typing speed for realism
                const speed = isTag ? 0 : Math.random() * 50 + 20; 
                setTimeout(typeWriter, speed);
            } else {
                // Loop text after a delay
                setTimeout(() => {
                    i = 0;
                    currentHTML = '';
                    typewriterElement.innerHTML = cursorHTML;
                    typeWriter();
                }, 10000);
            }
        }
        
        // Start typing effect when the creativity section becomes visible
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    // Start tying only once
                    if (i === 0) typeWriter();
                }
            });
        }, { threshold: 0.5 });
        
        observer.observe(document.getElementById('creativity'));
    }

});
