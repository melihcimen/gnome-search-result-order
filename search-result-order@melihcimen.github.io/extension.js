import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {SearchResultsView} from 'resource:///org/gnome/shell/ui/search.js';

// Ubuntu's web search provider is not a remote provider, and its id is the
// browser's desktop file, so it gets its own key.
const WEB_SEARCH = 'web-search';
// The Open Path extension's results only show up for paths, and they should
// win over web search, so it goes first unless the order says otherwise.
const OPEN_PATH = 'open-path';

function keyOf(provider) {
    if (provider.constructor?.name === 'WebSearcherSearchProvider')
        return WEB_SEARCH;
    return provider.id;
}

export default class SearchResultOrderExtension extends Extension {
    enable() {
        this._settings = this.getSettings();
        const self = this;

        // Remote providers are unregistered and registered again whenever
        // search settings or installed apps change, so sort after each one.
        this._origRegister = SearchResultsView.prototype._registerProvider;
        const orig = this._origRegister;
        SearchResultsView.prototype._registerProvider = function (provider) {
            orig.call(this, provider);
            self._reorder(this);
        };

        this._settings.connectObject('changed::order', () => this._reorder(this._view()), this);
        this._reorder(this._view());
    }

    _view() {
        return Main.overview.searchController?._searchResults ?? null;
    }

    _reorder(view) {
        const providers = view?._providers;
        if (!providers)
            return;
        const order = this._settings.get_strv('order');
        const rank = p => {
            const i = order.indexOf(keyOf(p));
            if (i !== -1)
                return i;
            return keyOf(p) === OPEN_PATH ? -1 : order.length;
        };
        const sorted = providers
            .map((p, i) => [p, i])
            .sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1])
            .map(x => x[0]);
        providers.splice(0, providers.length, ...sorted);
        sorted.forEach((p, i) => {
            if (p.display?.get_parent() === view._content)
                view._content.set_child_at_index(p.display, i);
        });
    }

    disable() {
        if (this._origRegister)
            SearchResultsView.prototype._registerProvider = this._origRegister;
        this._origRegister = null;
        this._settings?.disconnectObject(this);
        this._settings = null;
    }
}
