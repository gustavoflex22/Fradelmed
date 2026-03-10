<?php
/**
 * The base configuration for WordPress
 *
 * The wp-config.php creation script uses this file during the installation.
 * You don't have to use the web site, you can copy this file to "wp-config.php"
 * and fill in the values.
 *
 * This file contains the following configurations:
 *
 * * Database settings
 * * Secret keys
 * * Database table prefix
 * * Localized language
 * * ABSPATH
 *
 * @link https://wordpress.org/support/article/editing-wp-config-php/
 *
 * @package WordPress
 */

// ** Database settings - You can get this info from your web host ** //
/** The name of the database for WordPress */
define( 'DB_NAME', "u896212723_fradelmed" );

/** Database username */
define( 'DB_USER', "u896212723_fradelmed" );

/** Database password */
define( 'DB_PASSWORD', "g9PqrsyFd1~" );

/** Database hostname */
define( 'DB_HOST', "localhost" );

/** Database charset to use in creating database tables. */
define( 'DB_CHARSET', 'utf8mb4' );

/** The database collate type. Don't change this if in doubt. */
define( 'DB_COLLATE', '' );

/**#@+
 * Authentication unique keys and salts.
 *
 * Change these to different unique phrases! You can generate these using
 * the {@link https://api.wordpress.org/secret-key/1.1/salt/ WordPress.org secret-key service}.
 *
 * You can change these at any point in time to invalidate all existing cookies.
 * This will force all users to have to log in again.
 *
 * @since 2.6.0
 */
define( 'AUTH_KEY',          'rDvd?{-E0Q+w>1vj;GT{JBgXx5Ca}L%zw:nc05miz2l5^O5V+|=.OgAv<u?~o.w?' );
define( 'SECURE_AUTH_KEY',   'gnlRdc9>gTtp0%$eM/dFw[/ BKQZ5<]G<}L_b=niHq_l#Fh<=&f=P=&O{3vW6d+6' );
define( 'LOGGED_IN_KEY',     'pELw)fckAdg)>.[q*(-P({)O6/a &|s+xAex^f5Y!Ipo|OE{`Jt$LKS13wt@]D]5' );
define( 'NONCE_KEY',         '8VNFkH_#ysH7qlhu=x}W-^01~cYt)*u]Mvj55>5dM9-G2if`hYHS3nPE1.Z5*skg' );
define( 'AUTH_SALT',         'J(^I%g9SzBaKa5g<e{TW*FlIWUj<W]*N941rJOzpo=<@K!bqS+>@0UCWiu8},{]_' );
define( 'SECURE_AUTH_SALT',  'S~WH/6k <V}H>;m=>* (+u}E{1K{^IoYrf>o,^|2)*pGa,}Ty-SEV(L/ybjl5Ic~' );
define( 'LOGGED_IN_SALT',    'Hzefz}fCVesZ&e*xRnRBceI0C)erE{KRMz`2)lv1nPd0* 9]kBG8+H,Y9nx!P+#W' );
define( 'NONCE_SALT',        'B}O<7QP?N5u<<x?Oe]x=3d<JZH9_`1NmS`z>h1Z fqxvP*7G/NW#;.-94_$A-yMk' );
define( 'WP_CACHE_KEY_SALT', 'Q6LD_e4)g}w4U&(Dm~0jEUAM@]&u)no)h?rrhx;[A|{e56gPh!|WnC0c<7r,Jzdu' );


/**#@-*/

/**
 * WordPress database table prefix.
 *
 * You can have multiple installations in one database if you give each
 * a unique prefix. Only numbers, letters, and underscores please!
 */
$table_prefix = 'wp_';


/* Add any custom values between this line and the "stop editing" line. */

define( 'WP_HOME', 'https://mediumpurple-beaver-276747.hostingersite.com' );
define( 'WP_SITEURL', 'https://mediumpurple-beaver-276747.hostingersite.com' );



/**
 * For developers: WordPress debugging mode.
 *
 * Change this to true to enable the display of notices during development.
 * It is strongly recommended that plugin and theme developers use WP_DEBUG
 * in their development environments.
 *
 * For information on other constants that can be used for debugging,
 * visit the documentation.
 *
 * @link https://wordpress.org/support/article/debugging-in-wordpress/
 */
if ( ! defined( 'WP_DEBUG' ) ) {
	define( 'WP_DEBUG', true );
}
if ( ! defined( 'WP_DEBUG_LOG' ) ) {
	define( 'WP_DEBUG_LOG', true );
}
if ( ! defined( 'WP_DEBUG_DISPLAY' ) ) {
	define( 'WP_DEBUG_DISPLAY', false );
}
@ini_set( 'display_errors', 0 );

define( 'WP_ENVIRONMENT_TYPE', 'local' );
/* That's all, stop editing! Happy publishing. */

/** Absolute path to the WordPress directory. */
if ( ! defined( 'ABSPATH' ) ) {
	define( 'ABSPATH', __DIR__ . '/' );
}

/** Sets up WordPress vars and included files. */
require_once ABSPATH . 'wp-settings.php';
