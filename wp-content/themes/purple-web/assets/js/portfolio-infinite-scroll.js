document.addEventListener('DOMContentLoaded', () => {

    const container = document.querySelector('#posts-container');
    const trigger = document.querySelector('#portfolio-scroll-trigger');
    const loader = document.querySelector('#portfolio-loader');

    if (!container || !trigger || !loader) return;

    let loadedCount = Number(container.dataset.loadedCount);
    const totalPosts = Number(container.dataset.totalPosts);
    const postsPerPage = Number(container.dataset.ajaxPerPage);

    let loading = false;
    let hasMore = loadedCount < totalPosts;

    loader.style.display = 'none';

    if (!hasMore) return;

    const loadPosts = async () => {

        if (loading || !hasMore) return;

        loading = true;
        loader.style.display = 'flex';

        const formData = new FormData();

        formData.append('action', 'load_portfolio_posts');
        formData.append('nonce', portfolioAjax.nonce);
        formData.append('offset', loadedCount);
        formData.append('post_type', container.dataset.postType);
        formData.append('orderby', 'date');
        formData.append('order', 'DESC');

        try {

            const response = await fetch(portfolioAjax.ajaxUrl, {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error('HTTP ' + response.status);
            }

            const result = await response.json();

            if (!result.success) {
                throw new Error('Не удалось загрузить проекты');
            }
            if (result.data.html) {

                container.insertAdjacentHTML('beforeend', result.data.html);
                // Запускаем анимацию новых карточек
                if (typeof window.initScrollAnimations === 'function') {
                    window.initScrollAnimations(container);
                }
            }

            loadedCount += result.data.count;

            hasMore = result.data.has_more;

            if (!hasMore) {
                observer.disconnect();
            }

        } catch (error) {

            console.error('Portfolio AJAX:', error);

        } finally {

            loading = false;
            loader.style.display = 'none';

            if (hasMore) {
                observer.unobserve(trigger);
                observer.observe(trigger);
            }

        }

    };

    const observer = new IntersectionObserver((entries) => {

        if (entries[0].isIntersecting) {
            loadPosts();
        }

    }, {
        rootMargin: '300px 0px'
    });

    observer.observe(trigger);

});
