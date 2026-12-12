/* Lightweight compatibility shim when local jQuery file is absent */
if (typeof window.jQuery === 'undefined') {
    window.jQuery = window.$ = function () {
        return {
            ready: function (fn) {
                if (document.readyState !== 'loading') fn();
                else document.addEventListener('DOMContentLoaded', fn);
                return this;
            },
            on: function () { return this; }
        };
    };
}
