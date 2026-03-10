<?php
/**
 * Template: Termos de Uso
 */
get_header();
?>

<main id="conteudo" class="page-content page-content--policy">
  <section class="section section--light">
    <div class="container">
      <?php if ( have_posts() ) : ?>
        <?php while ( have_posts() ) : the_post(); ?>
          <article class="policy-card">
            <header class="section__header--compact">
              <span class="eyebrow">Documentos</span>
              <h1><?php the_title(); ?></h1>
            </header>
            <div class="policy-content">
              <?php
              $content = get_post_field( 'post_content', get_the_ID() );
              $content = str_replace( '02.916.028/0001-07', '61.089.270/0001-05', (string) $content );
              echo apply_filters( 'the_content', $content ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
              ?>
            </div>
          </article>
        <?php endwhile; ?>
      <?php endif; ?>
    </div>
  </section>
</main>

<?php
get_footer();
