document.addEventListener('DOMContentLoaded', () => {
    const wave = document.querySelector('.hover-wave');
    const header = document.querySelector('.header');

    header.addEventListener('mousemove', (e) => {
        const headerRect = header.getBoundingClientRect();
        // Calculate the mouse X position relative to the header
        const mouseX = e.clientX - headerRect.left;
        const waveX = mouseX - 125; // 125 is half of the wave width
        
        wave.style.transform = `translateX(${waveX}px)`;
        wave.style.opacity = '1';
    });

    header.addEventListener('mouseleave', () => {
        wave.style.opacity = '0';
    });

    const textSection = document.querySelector('.large-text-section');
    const scrollText = document.querySelector('.scroll-text');
    const fadeLetters = document.querySelectorAll('.letter.fade');
    const keepLetters = document.querySelectorAll('.letter.keep');
    const scrollLogo = document.querySelector('.scroll-logo');
    if (scrollLogo) {
        scrollLogo.style.cursor = 'pointer';
        scrollLogo.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
    
    let letterPositions = [];
    function calculatePositions() {
        if (!scrollText) return;
        const containerWidth = scrollText.offsetWidth;
        let totalWidth = 0;
        const widths = [];
        keepLetters.forEach(letter => {
            widths.push(letter.offsetWidth);
            totalWidth += letter.offsetWidth;
        });
        
        if (scrollLogo) {
            scrollLogo.style.width = totalWidth + 'px';
        }
        
        let currentTargetX = (containerWidth - totalWidth) / 2;
        
        letterPositions = [];
        keepLetters.forEach((letter, i) => {
            letterPositions.push({
                el: letter,
                startX: letter.offsetLeft,
                targetX: currentTargetX
            });
            currentTargetX += widths[i];
        });
    }
    
    setTimeout(calculatePositions, 100);
    window.addEventListener('resize', calculatePositions);
    
    window.addEventListener('scroll', () => {
        if (!textSection || !scrollText) return;
        const rect = textSection.getBoundingClientRect();
        
        let phase1Progress = 0;
        let phase2Progress = 0;
        let phase3Progress = 0;
        let phase4Progress = 0;
        
        if (rect.top <= 0) {
            const scrolledPast = -rect.top;
            
            // 1단계: 전체 텍스트 나타나기 (0 ~ 1500px)
            phase1Progress = scrolledPast / 1500;
            if (phase1Progress > 1) phase1Progress = 1;
            if (phase1Progress < 0) phase1Progress = 0;
            
            // 2단계: CORTIS 제외한 글자 사라지기 (1500px ~ 4500px)
            if (scrolledPast > 1500) {
                phase2Progress = (scrolledPast - 1500) / 3000;
                if (phase2Progress > 1) phase2Progress = 1;
            }
            
            // 3단계: 남은 글자들 가운데로 모이기 (4500px ~ 7500px)
            if (scrolledPast > 4500) {
                phase3Progress = (scrolledPast - 4500) / 3000;
                if (phase3Progress > 1) phase3Progress = 1;
            }
            
            // 4단계: 로고 서서히 나타나기 (8000px ~ 9250px, 스크롤당 약 8% 증가)
            if (scrolledPast > 8000) {
                phase4Progress = (scrolledPast - 8000) / 1250;
                if (phase4Progress > 1) phase4Progress = 1;
            }
        }
        
        scrollText.style.opacity = phase1Progress.toString();
        
        const fadeOpacity = 1 - phase2Progress;
        fadeLetters.forEach(letter => {
            letter.style.opacity = fadeOpacity.toString();
        });
        
        if (letterPositions.length > 0) {
            letterPositions.forEach(pos => {
                const moveX = (pos.targetX - pos.startX) * phase3Progress;
                pos.el.style.transform = `translateX(${moveX}px)`;
            });
        }
        
        if (scrollLogo) {
            scrollLogo.style.transform = 'none';
            if (phase4Progress >= 1) {
                scrollLogo.style.opacity = '';
                scrollLogo.classList.add('blinking');
            } else {
                scrollLogo.style.opacity = phase4Progress.toString();
                scrollLogo.classList.remove('blinking');
            }
        }
    });

    // Lazy loading animation for we-are-cortis members
    const memberBlocks = document.querySelectorAll('.member-block');
    if (memberBlocks.length > 0) {
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15, // Trigger when 15% is visible
            rootMargin: "0px 0px -50px 0px"
        });

        memberBlocks.forEach(block => {
            observer.observe(block);
        });
    }
});
