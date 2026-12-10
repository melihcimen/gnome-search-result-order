import Adw from 'gi://Adw';
import Gio from 'gi://Gio';
import GioUnix from 'gi://GioUnix';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk';
import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

const SPECIAL = {
    'applications': ['Applications', 'view-app-grid-symbolic'],
    'web-search': ['Web search (Ubuntu)', 'system-search-symbolic'],
    'open-path': ['Open Path (extension)', 'folder-open-symbolic'],
};

function openPathInstalled() {
    const uuid = 'open-path@melihcimen.github.io';
    return [GLib.get_user_data_dir(), ...GLib.get_system_data_dirs()].some(dir =>
        GLib.file_test(GLib.build_filenamev([dir, 'gnome-shell', 'extensions', uuid]), GLib.FileTest.IS_DIR));
}

// Desktop file IDs of installed search providers, like gnome-shell finds them.
function installedProviders() {
    const dirs = [GLib.get_user_data_dir(), ...GLib.get_system_data_dirs()];
    const ids = new Set();
    for (const dir of dirs) {
        const path = GLib.build_filenamev([dir, 'gnome-shell', 'search-providers']);
        let enumerator;
        try {
            enumerator = Gio.File.new_for_path(path).enumerate_children('standard::name', 0, null);
        } catch {
            continue;
        }
        let info;
        while ((info = enumerator.next_file(null))) {
            if (!info.get_name().endsWith('.ini'))
                continue;
            const kf = new GLib.KeyFile();
            try {
                kf.load_from_file(GLib.build_filenamev([path, info.get_name()]), 0);
                ids.add(kf.get_string('Shell Search Provider', 'DesktopId'));
            } catch {}
        }
    }
    return [...ids];
}

function describe(key) {
    if (SPECIAL[key])
        return SPECIAL[key];
    const app = GioUnix.DesktopAppInfo.new(key);
    if (!app)
        return null;
    return [app.get_name(), app.get_icon()];
}

export default class SearchResultOrderPrefs extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();
        const page = new Adw.PreferencesPage();
        const group = new Adw.PreferencesGroup({
            title: 'Result order',
            description: 'Groups higher in the list are shown first. Enter opens the first result.',
        });
        page.add(group);
        window.add(page);

        let rows = [];
        const build = () => {
            rows.forEach(r => group.remove(r));
            rows = [];

            // Saved order first, then anything installed that is not in it yet.
            const saved = settings.get_strv('order');
            const all = [...saved];
            if (openPathInstalled() && !all.includes('open-path'))
                all.unshift('open-path');
            for (const key of ['applications', 'web-search', ...installedProviders()]) {
                if (!all.includes(key))
                    all.push(key);
            }
            const keys = all.filter(k => describe(k) && (k !== 'open-path' || openPathInstalled()));

            keys.forEach((key, i) => {
                const [title, icon] = describe(key);
                const row = new Adw.ActionRow({title});
                const image = typeof icon === 'string'
                    ? new Gtk.Image({icon_name: icon})
                    : Gtk.Image.new_from_gicon(icon);
                image.pixel_size = 24;
                row.add_prefix(image);

                const move = (delta) => {
                    const next = [...keys];
                    [next[i], next[i + delta]] = [next[i + delta], next[i]];
                    settings.set_strv('order', next);
                    build();
                };
                const up = new Gtk.Button({
                    icon_name: 'go-up-symbolic', valign: Gtk.Align.CENTER,
                    sensitive: i > 0, tooltip_text: 'Move up',
                });
                up.add_css_class('flat');
                up.connect('clicked', () => move(-1));
                const down = new Gtk.Button({
                    icon_name: 'go-down-symbolic', valign: Gtk.Align.CENTER,
                    sensitive: i < keys.length - 1, tooltip_text: 'Move down',
                });
                down.add_css_class('flat');
                down.connect('clicked', () => move(1));
                row.add_suffix(up);
                row.add_suffix(down);
                group.add(row);
                rows.push(row);
            });
        };
        build();
    }
}
