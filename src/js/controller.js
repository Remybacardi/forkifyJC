import * as model from './model.js';
import {MODAL_CLOSE_SEC} from './config.js';
import recipeView from './views/recipeView.js';
import searchView from './views/searchView.js';
import resultsView from './views/resultsView.js';
import paginationView from './views/paginationView.js';
import bookmarksView from './views/bookmarksView.js';
import addRecipeView from './views/addRecipeView.js';


// import icons from '../img/icons.svg'; //parcel 1
// import icons from 'url:../img/icons.svg'; //parcel 2
import 'core-js/stable';
import 'regenerator-runtime/runtime';

if(module.hot) {
  module.hot.accept();
}

///////////////////////////////////////

const controlRecipes = async function () {
  try {
    const id = window.location.hash.slice(1);

    if(!id) return;
    recipeView.renderSpinner();

    // Update Results view to mark selected search result
    resultsView.update(model.getSearchResultsPage());

    bookmarksView.update(model.state.bookmarks);
    
    //Loading Recipe
    await model.loadRecipe(id);
    // const {recipe} = model.state;
    
    //Rendering Recipe
    recipeView.render(model.state.recipe);
    
  } catch (err) {
    recipeView.renderError();
    console.error(err);
  }

};

const controlSearchResults = async function() {
  try{
    resultsView.renderSpinner();
    //Get Search Query
    const query = searchView.getQuery();
    if(!query) return;

    //Load Search Results
    await model.loadSearchResults(query);

    //render results
    resultsView.render(model.getSearchResultsPage());

    //Render initial pagination buttons
    paginationView.render(model.state.search);


  } catch(err) {
    console.log(err);
  }
}

const controlPagination = function(goToPage) {
    // Render new requests
   resultsView.render(model.getSearchResultsPage(goToPage));

    //Render new pagination buttons
    paginationView.render(model.state.search);
}

const controlServings = function(newServings) {
  //Update the recipe servings (in state)
   model.updateServings(newServings);
  //Update the recipe view
   recipeView.update(model.state.recipe);
}

const controlAddBookmark = function() {
  //Add/remove bookmark

  if(!model.state.recipe.bookmarked) model.addBookmark(model.state.recipe) 
    else model.deleteBookmark(model.state.recipe.id)

// update recipe view
  recipeView.update(model.state.recipe);

  //render bookmarks
  bookmarksView.render(model.state.bookmarks);
}

const controlBookmarks = function() {
  bookmarksView.render(model.state.bookmarks);
}

const controlAddRecipe = async function(newRecipe) {
  try {
   addRecipeView.renderSpinner();
   
   await model.uploadRecipe(newRecipe);
   console.log(model.state.recipe);

   recipeView.render(model.state.recipe);

   addRecipeView.renderMessage();

   //Render bookmark View
   bookmarksView.render(model.state.bookmarks);

   //Change ID in URL
   window.history.pushState(null, '', `#${model.state.recipe.id}`);

   setTimeout(function() {
    addRecipeView.toggleWindow()
   }, MODAL_CLOSE_SEC * 1000);
  } catch(err) {
    console.error("***", err);
    addRecipeView.renderError(err);
  }
}

const init = function() {
  bookmarksView.addHandlerRender(controlBookmarks);
  recipeView.addHandlerRender(controlRecipes);
  recipeView.addHandlerUpdateServings(controlServings);
  recipeView.addHandlerAddBookmark(controlAddBookmark);
  searchView.addHandlerSearch(controlSearchResults);
  paginationView.addHandlerClick(controlPagination);
  addRecipeView.addHandlerUpload(controlAddRecipe);
}

init();