// The language pickers. Each one sits beside an upstream control (theme in the
// account menu, Appearance in Settings, the sign-in shell) so the upstream file
// only gains an import and one element.
import { SegmentedToggle } from "@/client/components/SegmentedToggle";
import {
  DropdownMenuGroup,
  DropdownMenuLabel,
} from "@/client/components/ui/dropdown-menu";
import { LOCALES, locale, setLocale } from "@/i18n/runtime";

// Language names are written in their own language and never translated.
const LANGUAGE_OPTIONS = LOCALES.map(({ id, label }) => ({
  value: id,
  label,
  icon: null,
}));

function LanguageToggle() {
  return (
    <SegmentedToggle
      showLabels
      items={LANGUAGE_OPTIONS}
      value={locale}
      onChange={(next) => {
        if (next !== locale) setLocale(next);
      }}
    />
  );
}

/** For the account dropdown, under Theme. */
export function LanguageDropdownGroup() {
  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel>Language</DropdownMenuLabel>
      <div className="px-1 pb-1">
        <LanguageToggle />
      </div>
    </DropdownMenuGroup>
  );
}

/** For Settings > Appearance. */
export function LanguageSetting() {
  return (
    <div className="flex items-center justify-between gap-6">
      <span className="text-sm">Language</span>
      <LanguageToggle />
    </div>
  );
}

/** For signed-out pages, which have no menu to hold it. */
export function LanguageCorner() {
  return (
    <div className="fixed right-4 top-4">
      <LanguageToggle />
    </div>
  );
}
