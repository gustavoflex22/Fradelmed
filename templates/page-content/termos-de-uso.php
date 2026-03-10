<?php
/**
 * Conteudo da pagina "Termos de Uso" editavel via VS Code.
 * Forca a troca do CNPJ antigo para o novo na renderizacao.
 */
$content = get_post_field( 'post_content', get_the_ID() );
$content = str_replace( '02.916.028/0001-07', '61.089.270/0001-05', (string) $content );
echo apply_filters( 'the_content', $content ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
