document.addEventListener('DOMContentLoaded', function () {
    const typeField = document.querySelector('#id_type');
    const categoryRow = document.querySelector('.form-row.field-category');

    function toggleCategoryField() {
        if (typeField.value === 'single') {
            categoryRow.style.display = '';
        } else {
            categoryRow.style.display = 'none';
        }
    }

    if (typeField && categoryRow) {
        typeField.addEventListener('change', toggleCategoryField);
        toggleCategoryField(); // initial load
    }
});
