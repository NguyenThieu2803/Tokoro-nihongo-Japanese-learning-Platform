interface GoogleTranslate {
    translate: {
        TranslateElement: new () => any;
    };
}

interface Window {
    google: GoogleTranslate;
    googleTranslateElementInit: () => void;
}