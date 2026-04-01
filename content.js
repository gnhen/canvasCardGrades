(async function() {
    'use strict';

    // Helper to convert hex color (#ffffff) + transparency (0-100) to rgba format
    function getRgba(hex, transparency) {
        let r = parseInt(hex.slice(1, 3), 16);
        let g = parseInt(hex.slice(3, 5), 16);
        let b = parseInt(hex.slice(5, 7), 16);
        let alpha = (100 - transparency) / 100; // 0 transparency = 1.0 opacity
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    // Load user settings from the extension popup
    const settings = await new Promise(resolve => {
        chrome.storage.sync.get({
            domain: '',
            hoverOnly: false,
            transparency: 10,
            bgColor: '#ffffff',
            textColor: '#2d3b45'
        }, resolve);
    });

    // Stop execution if a specific domain is set and we aren't currently on it
    if (settings.domain && !window.location.hostname.includes(settings.domain)) {
        return; 
    }

    // Fetch all enrollments via Canvas API
    async function fetchGrades() {
        try {
            const response = await fetch('/api/v1/users/self/enrollments?state[]=active');
            if (!response.ok) return {};
            const enrollments = await response.json();
            const gradeMap = {};
            
            enrollments.forEach(enrollment => {
                if (enrollment.course_id && enrollment.grades) {
                    const score = enrollment.grades.current_score || enrollment.grades.final_score;
                    gradeMap[enrollment.course_id] = (score !== null && score !== undefined) ? `${score}%` : 'N/A';
                }
            });
            return gradeMap;
        } catch (error) {
            return {};
        }
    }

    const courseGrades = await fetchGrades();

    function applyGradesToCards() {
        const cards = document.querySelectorAll('.ic-DashboardCard:not([data-grade-loaded="true"])');
        
        cards.forEach(card => {
            card.setAttribute('data-grade-loaded', 'true');
            card.style.position = 'relative';
            
            const linkElement = card.querySelector('.ic-DashboardCard__link');
            if (!linkElement) return;

            const match = linkElement.getAttribute('href').match(/\/courses\/(\d+)/);
            if (!match) return;
            
            const courseId = match[1];
            const grade = courseGrades[courseId] || 'N/A';

            const gradePill = document.createElement('div');
            gradePill.textContent = grade;
            
            // Apply User Settings
            const dynamicBgColor = getRgba(settings.bgColor, settings.transparency);

            Object.assign(gradePill.style, {
                position: 'absolute',
                top: '12px',
                left: '12px', 
                backgroundColor: dynamicBgColor,
                color: settings.textColor, 
                padding: '4px 10px',
                borderRadius: '999px', 
                fontWeight: 'bold',
                fontSize: '13px',
                boxShadow: '0 2px 5px rgba(0,0,0,0.3)',
                zIndex: '10', 
                pointerEvents: 'none',
                transition: 'opacity 0.2s ease-in-out' // Smooth fade in/out
            });

            // Handle hover logic
            if (settings.hoverOnly) {
                gradePill.style.opacity = '0'; // Hide by default
                
                card.addEventListener('mouseenter', () => {
                    gradePill.style.opacity = '1';
                });
                card.addEventListener('mouseleave', () => {
                    gradePill.style.opacity = '0';
                });
            } else {
                gradePill.style.opacity = '1'; // Always visible
            }

            card.appendChild(gradePill);
        });
    }

    setInterval(applyGradesToCards, 1000);
})();