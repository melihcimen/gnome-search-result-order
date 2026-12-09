<p align="center"><img src="assets/logo.png" width="128" alt=""></p>

# Search Result Order

A GNOME Shell extension to choose the order of result groups in the overview
search.

![Search for 5/8 with Calculator on top, next to the settings window](screenshots/search-result-order.png)

GNOME already lets you reorder search providers in Settings > Search, but not
everything is in that list. App results are always on top, and Ubuntu's
"Search online" result cannot be moved at all. With this extension you can put
any of them in any order.

This matters because **Enter opens the first result**. For example, with this
order:

1. Applications
2. Calculator
3. Web search
4. Files

typing `firefox` and pressing Enter opens Firefox, `5/8` gives the calculator
result, and `how to fix a wall` searches the web, because each time the first
group that has a result wins.

## Install

From [extensions.gnome.org](https://extensions.gnome.org/) (search for
"Search Result Order"), or by hand:

```sh
git clone https://github.com/melihcimen/gnome-search-result-order.git
cd gnome-search-result-order
make install
```

Log out and log back in, then:

```sh
gnome-extensions enable search-result-order@melihcimen.github.io
```

## Settings

Open the extension settings (Extensions app, or
`gnome-extensions prefs search-result-order@melihcimen.github.io`) and use the
up and down buttons. The list shows app results, Ubuntu's web search and every
installed search provider. Changes apply right away.

Providers you turn off in Settings > Search stay off; this extension only
changes the order.

## How it works

GNOME keeps the search providers in a list and shows them in that order. The
extension sorts that list by your saved order every time a provider is added,
which happens at startup and whenever search settings or installed apps
change. Turning the extension off restores the normal order after the next
change, or after you log in again.

## Compatibility

Tested on GNOME Shell 50 (Ubuntu). Bug reports are welcome.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).
