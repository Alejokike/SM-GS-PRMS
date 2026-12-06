/**
 * Web App entry point.
 * Apps Script calls doGet() every time someone opens the deployment URL.
 */
function doGet(e) {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('GS PRMS SM')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * Inlines the content of another HTML file of the project.
 * Used from index.html as: <?!= include('styles'); ?>
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}
