<?php
/**
 * Standalone regression test for WPML elements that are not posts.
 *
 * WPML runs the same hooks for posts, terms and string packages. Terms carry
 * a term_taxonomy_id that can equal an unrelated post's ID (issue #2), and
 * packages arrive as WPML_Package instead of WP_Post (issue #3).
 *
 * No PHPUnit, no WordPress: run it with any PHP 8.1+ binary.
 *
 *     php tests/non-post-elements.php
 *
 * @package WpmlXEtch
 */

declare(strict_types=1);

// ---- Minimal WordPress / WPML surface used by the classes under test ------
class WP_Post {
	public function __construct( public int $ID, public string $post_type = 'page', public string $post_content = '' ) {}
}
class WPML_Package {
	public int $ID = 7;
}

/** Post meta table that understands the two statements copy_etch_meta() runs. */
class Fake_WPDB {
	public string $postmeta = 'wp_postmeta';
	public array $meta      = array();

	public function prepare( string $sql, ...$args ): array {
		return array( $sql, $args );
	}
	public function query( array $prepared ): int {
		[ $sql, $args ] = $prepared;
		$is_etch        = static fn( string $key ): bool => (bool) preg_match( '/^_?etch_/', $key );
		if ( str_starts_with( $sql, 'DELETE' ) ) {
			$this->meta[ $args[0] ] = array_filter( $this->meta[ $args[0] ] ?? array(), static fn( $key ) => ! $is_etch( $key ), ARRAY_FILTER_USE_KEY );
			return 1;
		}
		[ $to, $from ]      = $args;
		$this->meta[ $to ] += array_filter( $this->meta[ $from ] ?? array(), $is_etch, ARRAY_FILTER_USE_KEY );
		return 1;
	}
}

$GLOBALS['wpdb']           = new Fake_WPDB();
$GLOBALS['__translations'] = array();

function apply_filters( $hook, $value, ...$args ) {
	return 'wpml_get_element_translations' === $hook ? $GLOBALS['__translations'] : $value;
}
function wp_cache_delete( $key, $group = '' ) {
	return true;
}
function parse_blocks( $content ) {
	return array(
		array(
			'blockName'   => 'etch/text',
			'attrs'       => array( 'content' => 'Hello world' ),
			'innerBlocks' => array(),
		),
	);
}
function get_post( $id ) {
	return $GLOBALS['__posts'][ $id ] ?? null;
}
function get_post_type( $id ) {
	return $GLOBALS['__posts'][ $id ]->post_type ?? '';
}
function get_post_meta( $id, $key, $single = false ) {
	return '';
}

define( 'ZS_WXE_VERSION', 'test' );
spl_autoload_register( static function ( string $class ): void {
	if ( str_starts_with( $class, 'WpmlXEtch\\' ) ) {
		require __DIR__ . '/../src/' . str_replace( '\\', '/', substr( $class, 10 ) ) . '.php';
	}
} );

use WpmlXEtch\Etch\ComponentParser;
use WpmlXEtch\Etch\MetaSync;
use WpmlXEtch\WPML\StringHandler;
use WpmlXEtch\WPML\TranslationSync;

// ---- Tiny assertion helper -------------------------------------------------
$GLOBALS['__fail'] = 0;
/** Compare a callback's result, reporting a TypeError as a failure. */
function check( string $label, callable $run, $expected ): void {
	try {
		$actual = $run();
	} catch ( \TypeError $e ) {
		$actual = 'TypeError: ' . $e->getMessage();
	}
	if ( $actual === $expected ) {
		echo "  ok   $label\n";
		return;
	}
	$GLOBALS['__fail']++;
	echo "  FAIL $label\n";
	echo '       expected: ' . var_export( $expected, true ) . "\n";
	echo '       actual:   ' . var_export( $actual, true ) . "\n";
}

$sync   = new TranslationSync();
$parser = new ComponentParser();
$string = new StringHandler( $parser );
$meta   = new MetaSync( $parser, $string, $sync );

/** Link element 500 as the translation of 499 and return post 500's meta. */
$link = static function ( ?string $element_type, array $source, array $target ) use ( $sync ): array {
	$GLOBALS['wpdb']->meta     = array( 499 => $source, 500 => $target );
	$GLOBALS['__translations'] = array(
		'en' => (object) array( 'element_id' => '499', 'original' => '1' ),
		'es' => (object) array( 'element_id' => '500', 'original' => '0' ),
	);
	$data = array( 'type' => 'update', 'trid' => 9, 'element_id' => 500 );
	if ( null !== $element_type ) {
		$data['element_type'] = $element_type;
	}
	$sync->sync_on_translation_update( $data );
	return $GLOBALS['wpdb']->meta[500];
};

$component = array( 'etch_component_properties' => 'props', 'etch_component_html_key' => 'Header' );
$plain     = array( '_thumbnail_id' => '3' );

echo "== issue #2: translation updates of elements that are not posts ==\n";
foreach ( array( 'tax_category', 'tax_nav_menu', 'package_acf', 'comment', null ) as $type ) {
	$name = $type ?? '(no element_type)';
	check( "$name keeps the meta of the component with the same ID", fn() => $link( $type, array(), $component ), $component );
	check( "$name does not copy component meta to an unrelated post", fn() => $link( $type, $component, $plain ), $plain );
}

echo "\n== issue #2: posts still sync ==\n";
foreach ( array( 'post_wp_block', 'post_page' ) as $type ) {
	check( "$type copies Etch meta, drops stale keys and keeps the rest",
		fn() => $link( $type, $component, $plain + array( 'etch_stale' => 'x' ) ), $plain + $component );
}

echo "\n== issue #3: string packages ==\n";
$package = array( 'contents' => array( 'title' => 'T', 'body' => 'B' ) );
check( 'md5 filter passes null content through', fn() => $meta->filter_md5_content( null, new WPML_Package() ), null );
check( 'md5 filter passes string content through', fn() => $meta->filter_md5_content( 'strings', new WPML_Package() ), 'strings' );
check( 'job data of a package is untouched', fn() => $string->exclude_wp_block_title( $package, new WPML_Package() ), $package );

echo "\n== issue #3: posts behave as before ==\n";
$etch                  = new WP_Post( 1, 'page', '<!-- wp:etch/text /-->' );
$GLOBALS['__posts'][1] = $etch;
check( 'md5 of an Etch post uses its translatable values', fn() => $meta->filter_md5_content( 'raw', $etch ), 'Hello world' );
check( 'md5 of a non-Etch post is untouched', fn() => $meta->filter_md5_content( 'raw', new WP_Post( 2 ) ), 'raw' );
check( 'component title stays out of the job', fn() => $string->exclude_wp_block_title( $package, new WP_Post( 3, 'wp_block' ) ),
	array( 'contents' => array( 'body' => 'B' ) ) );
check( 'page title stays in the job', fn() => $string->exclude_wp_block_title( $package, new WP_Post( 4 ) ), $package );

echo "\n" . ( 0 === $GLOBALS['__fail'] ? "ALL PASS\n" : "{$GLOBALS['__fail']} FAILURES\n" );
exit( $GLOBALS['__fail'] > 0 ? 1 : 0 );
