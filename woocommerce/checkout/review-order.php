<?php
/**
 * Review order table.
 *
 * @package WooCommerce\Templates
 * @version 5.2.0
 */

defined( 'ABSPATH' ) || exit;
?>
<table class="shop_table woocommerce-checkout-review-order-table">
	<thead>
		<tr>
			<th class="product-name"><?php esc_html_e( 'Produto', 'woocommerce' ); ?></th>
			<th class="product-total"><?php esc_html_e( 'Subtotal', 'woocommerce' ); ?></th>
		</tr>
	</thead>
	<tbody>
		<?php
		do_action( 'woocommerce_review_order_before_cart_contents' );

		foreach ( WC()->cart->get_cart() as $cart_item_key => $cart_item ) {
				$_product = apply_filters( 'woocommerce_cart_item_product', $cart_item['data'], $cart_item, $cart_item_key );

				if ( $_product && $_product->exists() && $cart_item['quantity'] > 0 && apply_filters( 'woocommerce_checkout_cart_item_visible', true, $cart_item, $cart_item_key ) ) {
					$remove_url = wc_get_cart_remove_url( $cart_item_key );
					$is_qty_min = (int) $cart_item['quantity'] <= 1;
					?>
					<tr class="<?php echo esc_attr( apply_filters( 'woocommerce_cart_item_class', 'cart_item', $cart_item, $cart_item_key ) ); ?>">
						<td class="product-name">
							<?php
							$thumbnail = $_product->get_image(
								'woocommerce_thumbnail',
								array(
									'class'    => 'checkout-product__thumb',
									'loading'  => 'lazy',
									'decoding' => 'async',
								)
							);
							?>
							<div class="checkout-item">
								<div class="checkout-item__details">
									<span class="checkout-product">
										<span class="checkout-product__thumb-wrap"><?php echo wp_kses_post( $thumbnail ); ?></span>
										<span class="checkout-product__name"><?php echo wp_kses_post( apply_filters( 'woocommerce_cart_item_name', $_product->get_name(), $cart_item, $cart_item_key ) ); ?></span>
									</span>
									<?php echo wc_get_formatted_cart_item_data( $cart_item ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
								</div>
								<div class="checkout-item__controls">
									<div class="quantity">
										<button
											type="button"
											class="qty-button qty-button--minus"
											aria-label="<?php echo esc_attr( sprintf( __( 'Diminuir quantidade de %s', 'woocommerce' ), wp_strip_all_tags( $_product->get_name() ) ) ); ?>"
											<?php echo $is_qty_min ? 'disabled aria-disabled="true"' : ''; ?>
										>-</button>
										<input
											type="number"
											class="input-text qty text"
											step="1"
											min="1"
											<?php if ( $_product->get_max_purchase_quantity() > 0 ) : ?>
											max="<?php echo esc_attr( $_product->get_max_purchase_quantity() ); ?>"
											<?php endif; ?>
											name="<?php echo esc_attr( "cart[{$cart_item_key}][qty]" ); ?>"
											value="<?php echo esc_attr( $cart_item['quantity'] ); ?>"
											title="<?php echo esc_attr_x( 'Qtd', 'Product quantity input tooltip', 'woocommerce' ); ?>"
											size="4"
											inputmode="numeric"
											autocomplete="off"
										/>
										<button type="button" class="qty-button qty-button--plus" aria-label="<?php echo esc_attr( sprintf( __( 'Aumentar quantidade de %s', 'woocommerce' ), wp_strip_all_tags( $_product->get_name() ) ) ); ?>">+</button>
									</div>
								</div>
							</div>
						</td>
						<td class="product-total">
							<div class="checkout-item__price-wrap">
								<span class="checkout-item__subtotal">
									<?php echo apply_filters( 'woocommerce_cart_item_subtotal', WC()->cart->get_product_subtotal( $_product, $cart_item['quantity'] ), $cart_item, $cart_item_key ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
								</span>
								<a
									class="checkout-item__remove fm-checkout-item-remove"
									href="<?php echo esc_url( $remove_url ); ?>"
									aria-label="<?php echo esc_attr( sprintf( __( 'Remover %s', 'woocommerce' ), wp_strip_all_tags( $_product->get_name() ) ) ); ?>"
								>
									<span aria-hidden="true">&#128465;</span>
									<span class="screen-reader-text"><?php esc_html_e( 'Remover item', 'woocommerce' ); ?></span>
								</a>
							</div>
						</td>
					</tr>
					<?php
				}
		}

		do_action( 'woocommerce_review_order_after_cart_contents' );
		?>
	</tbody>
	<tfoot>
		<tr class="cart-subtotal">
			<th><?php esc_html_e( 'Subtotal', 'woocommerce' ); ?></th>
			<td><?php wc_cart_totals_subtotal_html(); ?></td>
		</tr>

		<?php foreach ( WC()->cart->get_coupons() as $code => $coupon ) : ?>
			<tr class="cart-discount coupon-<?php echo esc_attr( sanitize_title( $code ) ); ?>">
				<th><?php wc_cart_totals_coupon_label( $coupon ); ?></th>
				<td><?php wc_cart_totals_coupon_html( $coupon ); ?></td>
			</tr>
		<?php endforeach; ?>

		<?php if ( WC()->cart->needs_shipping() && WC()->cart->show_shipping() ) : ?>
			<?php do_action( 'woocommerce_review_order_before_shipping' ); ?>
			<?php wc_cart_totals_shipping_html(); ?>
			<?php do_action( 'woocommerce_review_order_after_shipping' ); ?>
		<?php endif; ?>

		<?php foreach ( WC()->cart->get_fees() as $fee ) : ?>
			<tr class="fee">
				<th><?php echo esc_html( $fee->name ); ?></th>
				<td><?php wc_cart_totals_fee_html( $fee ); ?></td>
			</tr>
		<?php endforeach; ?>

		<?php if ( wc_tax_enabled() && ! WC()->cart->display_prices_including_tax() ) : ?>
			<?php if ( 'itemized' === get_option( 'woocommerce_tax_total_display' ) ) : ?>
				<?php foreach ( WC()->cart->get_tax_totals() as $code => $tax ) : // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited ?>
					<tr class="tax-rate tax-rate-<?php echo esc_attr( sanitize_title( $code ) ); ?>">
						<th><?php echo esc_html( $tax->label ); ?></th>
						<td><?php echo wp_kses_post( $tax->formatted_amount ); ?></td>
					</tr>
				<?php endforeach; ?>
			<?php else : ?>
				<tr class="tax-total">
					<th><?php echo esc_html( WC()->countries->tax_or_vat() ); ?></th>
					<td><?php wc_cart_totals_taxes_total_html(); ?></td>
				</tr>
			<?php endif; ?>
		<?php endif; ?>

		<?php do_action( 'woocommerce_review_order_before_order_total' ); ?>

		<tr class="order-total">
			<th><?php esc_html_e( 'Total', 'woocommerce' ); ?></th>
			<td><?php wc_cart_totals_order_total_html(); ?></td>
		</tr>

		<?php do_action( 'woocommerce_review_order_after_order_total' ); ?>
	</tfoot>
</table>
