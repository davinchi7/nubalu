<script lang="ts">
	// Logo principal (símbolo + logotipo). El color sigue a --logo, así se adapta al modo oscuro.
	let { alto = 28 }: { alto?: number } = $props();
</script>

<svg viewBox="10 8 594 120" height={alto} role="img" aria-label="Nubalu">
	<g transform="translate(0,-4) scale(1.25)">
		<g fill="var(--logo)">
			<circle cx="30" cy="54" r="14" />
			<circle cx="51" cy="42" r="22" />
			<circle cx="73" cy="51" r="17" />
			<rect x="30" y="46" width="43" height="22" />
		</g>
		<circle cx="31" cy="81" r="5" fill="var(--luz)" />
		<circle cx="50" cy="91" r="5" fill="var(--chispa)" />
		<circle cx="70" cy="84" r="5" fill="var(--brisa)" />
	</g>
	<g transform="translate(140,6)">
		<g fill="none" stroke="var(--logo)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round">
			<path
				d="M7,100 V70 A30,30 0 0 1 67,70 V100 M95,40 V70 A30,30 0 0 0 155,70 V40 M183,10 V100 M331,40 V100 M359,10 V100 M387,40 V70 A30,30 0 0 0 447,70 V40"
			/>
			<circle cx="213" cy="70" r="30" />
			<circle cx="301" cy="70" r="30" />
		</g>
	</g>
</svg>
