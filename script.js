document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const form = document.getElementById('age-form');
    const dayInput = document.getElementById('day');
    const monthInput = document.getElementById('month');
    const yearInput = document.getElementById('year');
    const resetBtn = document.getElementById('reset-btn');
    const copyBtn = document.getElementById('copy-btn');
    const downloadBtn = document.getElementById('download-btn');
    const themeToggle = document.getElementById('theme-toggle');
    const toast = document.getElementById('toast');
    
    // UI States
    const emptyState = document.getElementById('empty-state');
    const loadingState = document.getElementById('loading-state');
    const resultsContent = document.getElementById('results-content');
    
    // Result Elements
    const els = {
        years: document.getElementById('res-years'),
        months: document.getElementById('res-months'),
        days: document.getElementById('res-days'),
        totMonths: document.getElementById('tot-months'),
        totWeeks: document.getElementById('tot-weeks'),
        totDays: document.getElementById('tot-days'),
        totHours: document.getElementById('tot-hours'),
        totMinutes: document.getElementById('tot-minutes'),
        totSeconds: document.getElementById('tot-seconds'),
        nextBday: document.getElementById('next-bday'),
        zodiac: document.getElementById('zodiac'),
        dayOfWeek: document.getElementById('day-of-week'),
        ageCategory: document.getElementById('age-category'),
        leapYear: document.getElementById('leap-year'),
        funFact: document.getElementById('fun-fact')
    };

    let liveTimer = null;
    let currentAgeData = null;

    // Theme Toggle
    themeToggle.addEventListener('click', () => {
        const html = document.documentElement;
        const isDark = html.getAttribute('data-theme') === 'dark';
        html.setAttribute('data-theme', isDark ? 'light' : 'dark');
        
        document.querySelector('.sun-icon').style.display = isDark ? 'none' : 'block';
        document.querySelector('.moon-icon').style.display = isDark ? 'block' : 'none';
    });

    // Validation
    const validateInputs = () => {
        let isValid = true;
        const d = parseInt(dayInput.value, 10);
        const m = parseInt(monthInput.value, 10);
        const y = parseInt(yearInput.value, 10);
        
        const inputsArr = [
            { el: dayInput, val: d, type: 'day' },
            { el: monthInput, val: m, type: 'month' },
            { el: yearInput, val: y, type: 'year' }
        ];

        inputsArr.forEach(inp => {
            const wrapper = inp.el.parentElement;
            const errorEl = document.getElementById(`${inp.type}-error`);
            wrapper.classList.remove('error');
            errorEl.textContent = '';
            
            if (!inp.el.value) {
                wrapper.classList.add('error');
                errorEl.textContent = 'Required';
                isValid = false;
            }
        });

        if (!isValid) return false;

        const currentYear = new Date().getFullYear();
        if (y > currentYear) return setError('year', 'Must be in past');
        if (m < 1 || m > 12) return setError('month', 'Invalid month');
        if (d < 1 || d > 31) return setError('day', 'Invalid day');

        const dateObj = new Date(y, m - 1, d);
        if (dateObj.getFullYear() !== y || dateObj.getMonth() !== m - 1 || dateObj.getDate() !== d) {
            return setError('day', 'Invalid date');
        }

        const today = new Date();
        if (dateObj > today) return setError('year', 'Must be in past');

        return { d, m, y, birthDate: dateObj };
    };

    const setError = (type, msg) => {
        const input = document.getElementById(type);
        input.parentElement.classList.add('error');
        document.getElementById(`${type}-error`).textContent = msg;
        return false;
    };

    // Calculations
    const calculateAgeData = (birthDate) => {
        const today = new Date();
        
        // Exact Age
        let years = today.getFullYear() - birthDate.getFullYear();
        let months = today.getMonth() - birthDate.getMonth();
        let days = today.getDate() - birthDate.getDate();

        if (days < 0) {
            months--;
            const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
            days += prevMonth.getDate();
        }
        if (months < 0) {
            years--;
            months += 12;
        }

        // Totals
        const diffTime = Math.abs(today - birthDate);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        const totalMonths = (years * 12) + months;
        const totalWeeks = Math.floor(diffDays / 7);
        const totalHours = diffDays * 24;
        const totalMinutes = totalHours * 60;
        
        // Next Birthday
        let nextBdayDate = new Date(today.getFullYear(), birthDate.getMonth(), birthDate.getDate());
        if (nextBdayDate < today) {
            nextBdayDate.setFullYear(today.getFullYear() + 1);
        }
        const bdayDiff = Math.ceil((nextBdayDate - today) / (1000 * 60 * 60 * 24));
        
        // Extras
        const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayOfWeek = daysOfWeek[birthDate.getDay()];
        
        const getZodiac = (d, m) => {
            const signs = ['Capricorn', 'Aquarius', 'Pisces', 'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius'];
            const lastDays = [19, 18, 20, 19, 20, 20, 22, 22, 22, 22, 21, 21];
            return (d > lastDays[m - 1]) ? signs[m % 12] : signs[m - 1];
        };
        const zodiac = getZodiac(birthDate.getDate(), birthDate.getMonth() + 1);

        const getAgeCategory = (y) => {
            if (y < 13) return 'Child 🎈';
            if (y < 20) return 'Teenager 🎧';
            if (y < 60) return 'Adult 💼';
            return 'Senior 👑';
        };

        const isLeapYear = (y) => (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);

        const facts = [
            "You've breathed roughly " + (totalMinutes * 16).toLocaleString() + " times.",
            "Your heart has beaten about " + (totalMinutes * 80).toLocaleString() + " times.",
            "You've slept for about " + (Math.floor(years / 3)) + " years.",
            "You have orbited the sun " + years + " times."
        ];

        return {
            years, months, days, totalMonths, totalWeeks, diffDays, totalHours, totalMinutes,
            bdayStr: bdayDiff === 0 ? 'Today! 🎂' : `${bdayDiff} Days`,
            dayOfWeek, zodiac, ageCategory: getAgeCategory(years),
            leapYear: isLeapYear(birthDate.getFullYear()) ? 'Yes' : 'No',
            funFact: facts[Math.floor(Math.random() * facts.length)],
            birthDate
        };
    };

    // Animation
    const animateValue = (el, end, duration, format = false) => {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const val = Math.floor(progress * end);
            el.innerHTML = format ? val.toLocaleString() : val;
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                el.innerHTML = format ? end.toLocaleString() : end;
            }
        };
        window.requestAnimationFrame(step);
    };

    const startLiveSeconds = (birthDate) => {
        if (liveTimer) clearInterval(liveTimer);
        const update = () => {
            const diff = Math.floor((new Date() - birthDate) / 1000);
            els.totSeconds.innerHTML = diff.toLocaleString();
        };
        update();
        liveTimer = setInterval(update, 1000);
    };

    const updateUI = (data) => {
        currentAgeData = data;
        
        animateValue(els.years, data.years, 1000);
        animateValue(els.months, data.months, 1000);
        animateValue(els.days, data.days, 1000);
        
        animateValue(els.totMonths, data.totalMonths, 1000, true);
        animateValue(els.totWeeks, data.totalWeeks, 1000, true);
        animateValue(els.totDays, data.diffDays, 1000, true);
        animateValue(els.totHours, data.totalHours, 1000, true);
        animateValue(els.totMinutes, data.totalMinutes, 1000, true);
        
        els.nextBday.textContent = data.bdayStr;
        els.zodiac.textContent = data.zodiac;
        els.dayOfWeek.textContent = data.dayOfWeek;
        els.ageCategory.textContent = data.ageCategory;
        els.leapYear.textContent = data.leapYear;
        els.funFact.textContent = data.funFact;

        startLiveSeconds(data.birthDate);
    };

    // Events
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const validData = validateInputs();
        
        if (validData) {
            emptyState.classList.add('hidden');
            resultsContent.classList.add('hidden');
            loadingState.classList.remove('hidden');
            
            // Scroll to results on mobile
            if (window.innerWidth < 900) {
                document.getElementById('results-panel').scrollIntoView({ behavior: 'smooth' });
            }

            setTimeout(() => {
                loadingState.classList.add('hidden');
                resultsContent.classList.remove('hidden');
                
                const data = calculateAgeData(validData.birthDate);
                updateUI(data);
            }, 800);
        }
    });

    resetBtn.addEventListener('click', () => {
        form.reset();
        emptyState.classList.remove('hidden');
        resultsContent.classList.add('hidden');
        loadingState.classList.add('hidden');
        if (liveTimer) clearInterval(liveTimer);
        document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
        document.querySelectorAll('.error-msg').forEach(el => el.textContent = '');
    });

    // Toast Notification
    const showToast = (msg) => {
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 3000);
    };

    // Export Actions
    const generateResultText = () => {
        if (!currentAgeData) return '';
        return `My Exact Age: ${currentAgeData.years} Years, ${currentAgeData.months} Months, ${currentAgeData.days} Days
Total Months: ${currentAgeData.totalMonths.toLocaleString()}
Total Days: ${currentAgeData.diffDays.toLocaleString()}
Zodiac: ${currentAgeData.zodiac}
Day of Birth: ${currentAgeData.dayOfWeek}
Calculated via AgeCalc Pro.`;
    };

    copyBtn.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(generateResultText());
            showToast('Results copied to clipboard!');
        } catch (err) {
            showToast('Failed to copy results.');
        }
    });

    downloadBtn.addEventListener('click', () => {
        const text = generateResultText();
        if (!text) return;
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'age_results.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Results downloaded!');
    });
});