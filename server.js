const express = require('express');
const app = express();
const port = 3000;
const path = require('path');
const axios = require('axios');
const { format } = require('date-fns');


const requestTime = function(req, res, next) {
    req.requestTime = Date.now();
    next()
}

app.use(requestTime);

app.use(express.static(path.join(__dirname, 'public')));

app.set('view engine', 'pug');

app.get('/', (req, res) => {
    //The app.locals object contains properties that are local variables in the application,
    // and they persist for the entire lifetime of the application

    app.locals.dateFns = require('date-fns');
    res.render('home', {
        title: "Make HTML files"
    });
});

app.get('/new', (req, res) => {
    let responseText = 'New Response!</br>';
    responseText += `<small>Requested at: ${req.requestTime}</small>`;
    res.send(responseText);
});

async function searchHN(query){
    const response = await axios.get(
    `https://hn.algolia.com/api/v1/search?query=${query}&tags=story&hitsPerPage=90`
    );
    return response.data;
};

app.get('/search', async (req, res) => {
    try{ 
        const searchQuery = req.query.q;
    if(!searchQuery){
        res.redirect(302, '/');
        return
    }
    const results = await searchHN(searchQuery);
    //utilizing the search.pug template to get an HTML representation of the result.
    res.render('search', {
        title: `Search results for: ${searchQuery}`,
        searchResults: results,
        searchQuery
    }) 
    } catch (err){
        next(err);
    };
});

app.use(function (err, req, res, next) {
    console.error(err);
    res.set('Content-Type', 'text/html')
    res.status(500).send('<h1>Internal Server Error</h1>');
});

const server = app.listen(port, () => {
    console.log(`server listening http://localhost:${port}`);
});
