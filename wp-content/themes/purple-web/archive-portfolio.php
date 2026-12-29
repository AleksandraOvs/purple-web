<?php

/**
 * The template for displaying archive pages
 *
 * @package purple
 */

get_header();

global $wp_query;

$archive_post_type = get_query_var('post_type');

if (empty($archive_post_type)) {
	$archive_post_type = get_queried_object()->name ?? 'post';
}

?>

<main id="primary">
	<section class="section__post-content">
		<div class="fixed-container">

			<div class="breadcrumbs__list">
				<?php echo site_breadcrumbs(); ?>
			</div>

			<div class="section-hero__inner__content">
				<?php the_archive_title('<h1 class="title hero-heading">', '</h1>'); ?>

				<?php
				the_archive_description('<div class="hero-description">', '</div>');
				?>
			</div>

			<?php if (have_posts()) : ?>

				<div
					id="posts-container"
					class="posts-grid"
					data-post-type="<?php echo esc_attr(is_array($archive_post_type) ? reset($archive_post_type) : $archive_post_type); ?>"
					data-total-posts="<?php echo esc_attr($wp_query->found_posts); ?>"
					data-loaded-count="<?php echo esc_attr($wp_query->post_count); ?>"
					data-ajax-per-page="2" data-scroll-animation="fade">

					<?php while (have_posts()) : the_post(); ?>

						<?php
						get_template_part(
							'template-parts/content',
							get_post_type()
						);
						?>

					<?php endwhile; ?>

				</div>

				<div id="portfolio-loader" class="loader" aria-label="Загрузка проектов" role="status">
					<span></span>
					<span></span>
					<span></span>
				</div>
				<div id="portfolio-scroll-trigger"></div>

			<?php endif; ?>

		</div>
	</section>
</main>

<?php
get_sidebar();
get_footer();
