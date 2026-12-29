<?php

/**
 * The template for displaying archive pages
 *
 * @link https://developer.wordpress.org/themes/basics/template-hierarchy/
 *
 * @package purple
 */

get_header();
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


				<div id="posts-container" class="posts-grid">
					<?php
					/* Start the Loop */
					while (have_posts()) :

						the_post();

						/*
				 * Include the Post-Type-specific template for the content.
				 * If you want to override this in a child theme, then include a file
				 * called content-___.php (where ___ is the Post Type name) and that will be used instead.
				 */
						get_template_part('template-parts/content', get_post_type());

					endwhile;

					?>
				</div>
			<?php
				nums_pagination();


			endif;
			?>
		</div>

	</section>

</main><!-- #main -->

<?php
get_sidebar();
get_footer();
