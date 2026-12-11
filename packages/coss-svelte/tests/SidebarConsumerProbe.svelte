<script lang="ts">
import { useSidebar } from "../src/sidebar-utils.js";

const sidebar = useSidebar();

export { sidebar };
</script>

<output data-testid="sidebar-hook-state">
	{sidebar.state}:{sidebar.open}:{sidebar.openMobile}:{sidebar.isMobile}
</output>
<button type="button" data-testid="hook-set-open-false" onclick={() => sidebar.setOpen(false)}>
	Set Closed
</button>
<button type="button" data-testid="hook-toggle" onclick={() => sidebar.toggleSidebar()}>
	Hook Toggle
</button>
