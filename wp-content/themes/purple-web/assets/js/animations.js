document.addEventListener('DOMContentLoaded', () => {

    const animationObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;

                entry.target.classList.add('is-visible');

                observer.unobserve(entry.target);
            });
        },
        {
            threshold: 0.15,
            rootMargin: '0px 0px -50px 0px',
        }
    );

    // Функция инициализации анимации
    window.initScrollAnimations = (elements = document) => {

        const animatedElements = elements.querySelectorAll
            ? elements.querySelectorAll('[data-scroll-animation]')
            : [];

        animatedElements.forEach((element) => {

            if (element.classList.contains('is-visible')) return;

            animationObserver.observe(element);

        });

    };

    // Первоначальная инициализация
    initScrollAnimations();

    /*
     * ========================================
     * Кнопка "Наверх"
     * ========================================
     */

    const scrollTopButton = document.querySelector('.scroll-top');

    if (scrollTopButton) {

        const toggleScrollTopButton = () => {
            if (window.scrollY > window.innerHeight) {
                scrollTopButton.classList.add('is-visible');
            } else {
                scrollTopButton.classList.remove('is-visible');
            }
        };

        window.addEventListener('scroll', toggleScrollTopButton, {
            passive: true
        });

        toggleScrollTopButton();

        scrollTopButton.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });

    }

});
