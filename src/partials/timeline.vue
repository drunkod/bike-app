<template>
<div class="panelvis">
    <timeline ref="timeline"
    :items="items"
    :groups="groups"
    :options="options">
    </timeline>
    </div>

</template>

<script>
import { Timeline } from 'vue2vis';
export default {
    components: { Timeline },
    data() {
        return {
        groups: [{
            id: 0,
            content: 'Group 1'
        }],
        items: [{
            id: 0,
            group: 0,
            start: new Date(),
            content: 'Item 1'
        }],
        options: {
            editable: true 
        }
        }
    },
    mounted() {
    this.$nextTick(function () {
        
        })
    }
};
</script>

<style>



</style>

<style scoped>


.panelvis {
    background-color: rgba(255, 255, 255, 0.7);
    z-index: 1000000;
    bottom: -110px;
    width: 100%;
    position: fixed;
}
.right-icon {
  margin-left: 10px;
}
.right-label {
  color: #666;
}
</style>
