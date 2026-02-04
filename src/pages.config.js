
import History from './pages/History';
import Home from './pages/Home';
import Interview from './pages/Interview';
import __Layout from './Layout.jsx';


export const PAGES = {
    "History": History,
    "Home": Home,
    "Interview": Interview,
}

export const pagesConfig = {
    mainPage: "Interview",
    Pages: PAGES,
    Layout: __Layout,
};