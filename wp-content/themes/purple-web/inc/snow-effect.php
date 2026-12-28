<?php

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Purple Web — Falling Snow Effect
 */
add_action('wp_enqueue_scripts', 'pw_enqueue_snow_effect');

function pw_enqueue_snow_effect()
{

    if (is_admin()) {
        return;
    }

    $theme_dir = get_stylesheet_directory();
    $theme_uri = get_stylesheet_directory_uri();

    $css_path = $theme_dir . '/snow/css/snow.css';
    $js_path  = $theme_dir . '/snow/js/snow.js';

    // CSS
    if (file_exists($css_path)) {
        wp_enqueue_style(
            'pw-snow',
            $theme_uri . '/snow/css/snow.css',
            array(),
            filemtime($css_path)
        );
    }

    // JavaScript
    if (file_exists($js_path)) {
        wp_enqueue_script(
            'pw-snow',
            $theme_uri . '/snow/js/snow.js',
            array(),
            filemtime($js_path),
            array(
                'in_footer' => true,
                'strategy'  => 'defer',
            )
        );
    }
}
