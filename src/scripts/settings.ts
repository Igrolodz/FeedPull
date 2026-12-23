export const categoryClick = (categoryId: string) => {
    console.log(`Category clicked: ${categoryId}`);
    const categories = document.querySelectorAll(".settings-category");
    const panels = document.querySelectorAll(".panel-content");

    panels.forEach(panel => {
        panel.classList.remove("active");
    });
    const clickedPanel = document.getElementById(`${categoryId}-panel`);
    if(clickedPanel) clickedPanel.classList.add("active");

    categories.forEach(category => {
        category.classList.remove("active");
    });
    const clickedCategory = document.getElementById(categoryId);
    if(clickedCategory) clickedCategory.classList.add("active");
}