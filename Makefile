UUID = search-result-order@melihcimen.github.io
DEST = $(HOME)/.local/share/gnome-shell/extensions/$(UUID)
FILES = extension.js prefs.js metadata.json schemas/org.gnome.shell.extensions.search-result-order.gschema.xml

.PHONY: install uninstall zip

install:
	glib-compile-schemas $(UUID)/schemas
	mkdir -p $(DEST)/schemas
	cd $(UUID) && cp extension.js prefs.js metadata.json $(DEST)/ && cp schemas/* $(DEST)/schemas/

uninstall:
	rm -rf $(DEST)

zip:
	mkdir -p dist && rm -f dist/$(UUID).shell-extension.zip
	cd $(UUID) && zip -q ../dist/$(UUID).shell-extension.zip $(FILES)
