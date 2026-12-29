<?php

/**
 * Portfolio infinite scroll
 */

// Подключение JS
add_action('wp_enqueue_scripts', function () {

    if (!is_post_type_archive()) {
        return;
    }

    wp_enqueue_script(
        'portfolio-infinite-scroll',
        get_template_directory_uri() . '/assets/js/portfolio-infinite-scroll.js',
        [],
        '1.0.0',
        true
    );

    wp_localize_script('portfolio-infinite-scroll', 'portfolioAjax', [
        'ajaxUrl' => admin_url('admin-ajax.php'),
        'nonce'   => wp_create_nonce('portfolio_infinite_scroll'),
    ]);
});


// AJAX обработчик
add_action('wp_ajax_load_portfolio_posts', 'load_portfolio_posts');
add_action('wp_ajax_nopriv_load_portfolio_posts', 'load_portfolio_posts');


function load_portfolio_posts()
{

    check_ajax_referer('portfolio_infinite_scroll', 'nonce');

    $offset = isset($_POST['offset'])
        ? absint($_POST['offset'])
        : 0;

    $post_type = isset($_POST['post_type'])
        ? sanitize_key($_POST['post_type'])
        : '';

    if (!$post_type || $offset < 4) {
        wp_send_json_error();
    }

    $posts_per_page = 4;

    $orderby = isset($_POST['orderby'])
        ? sanitize_text_field(wp_unslash($_POST['orderby']))
        : 'date';

    $order = isset($_POST['order']) && strtoupper($_POST['order']) === 'ASC'
        ? 'ASC'
        : 'DESC';

    $query = new WP_Query([
        'post_type'           => $post_type,
        'post_status'         => 'publish',
        'posts_per_page'      => $posts_per_page,
        'offset'              => $offset,
        'orderby'             => $orderby,
        'order'               => $order,
        'ignore_sticky_posts' => true,
    ]);

    ob_start();

    while ($query->have_posts()) {
        $query->the_post();

        get_template_part(
            'template-parts/content',
            get_post_type()
        );
    }

    $html = ob_get_clean();

    wp_send_json_success([
        'html'     => $html,
        'has_more' => $query->post_count === $posts_per_page,
        'count'    => $query->post_count,
    ]);

    wp_reset_postdata();

    wp_send_json_success([
        'html'     => $html,
        'has_more' => $loaded_count < $total_posts,
        'count'    => $query->post_count,
    ]);
}


add_action('pre_get_posts', function ($query) {

    if (
        !is_admin() &&
        $query->is_main_query() &&
        $query->is_post_type_archive('portfolio')
    ) {
        $query->set('posts_per_page', 4);
    }
});
