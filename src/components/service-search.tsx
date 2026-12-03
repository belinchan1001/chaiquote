import { lazy, useEffect, useId, useRef, useState, type ComponentType } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Building2, Loader2, Signal, Smartphone, Wifi, X } from "lucide-react";
import { AiFilterEntry } from "@/components/ai-filter-entry";
import { PartialBoundary } from "@/lib/lazy-island";
import { LazyEstateSuggest as EstateSuggest } from "@/components/lazy-estate-suggest";
import { LazyIsland } from "@/lib/lazy-island";
import { IntakeFields } from "@/components/intake-fields";
import { Button } from "@/components/ui/button";
import { useDesk } from "@/lib/desk";
import { useI18n } from "@/lib/i18n";
import type { Category, Housing, ProviderId } from "@/lib/plans";
import {
  currentLabel,
  dropConflictingTargets,
  expiryLabel,
  needLabel,
  serviceTypeLabel,
  targetListLabel,
  toPortInSearch,
  type BusinessSpeedId,
  type CurrentId,
  type ExpiryId,
  type FibreSpeedId,
  type MobileNeedId,
} from "@/lib/port-in";
import { compactSearch } from "@/lib/search";
import type { MessageKey } from "@/lib/messages";

const HousingGuessNote = lazy(() =>
  import("@/components/housing-guess")
    .then((mod) => ({ default: mod.HousingGuessNote }))
    .catch(() => ({ default: () => null })) as Promise<{ default: ComponentType<any> }>,
);

type PickedHit = {
  name: string;
  nameEN?: string;
  address: string;
  addressEN?: string;
  district: string;
  housing?: Housing;
};

/** Same zh/en join as addressHitValue, without pulling the estate catalogue into the hero. */
function pickedEstateLabel(hit: PickedHit, locale: "zh" | "en") {
  const name = locale === "en" && hit.nameEN?.trim() ? hit.nameEN.trim() : hit.name;
  const address = (locale === "en" && hit.addressEN?.trim() ? hit.addressEN : hit.address).trim();
  if (!address) return name;
  return locale === "en" ? `${name}, ${address}` : `${name}，${address}`;
}

const SERVICES: {
  cat: Category;
  title: MessageKey;
  hint: MessageKey;
  icon: typeof Wifi;
}[] = [
  { cat: "broadband", title: "intakeOpenFibre", hint: "intakeFibreHint", icon: Wifi },
  { cat: "mobile", title: "intakeOpenMobile", hint: "intakeMobileHint", icon: Smartphone },
  { cat: "home5g", title: "intakeOpenHome5g", hint: "intakeHome5gHint", icon: Signal },
  { cat: "business", title: "intakeOpenBusiness", hint: "intakeBusinessHint", icon: Building2 },
];

export function ServiceSearch() {
  const router = useRouter();
  const navigate = useNavigate();
  const setInquiry = useDesk((s) => s.setInquiry);
  const stored = useDesk((s) => s.inquiry);
  const { t, locale } = useI18n();
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  const [estate, setEstate] = useState(stored.estate);
  const [housing, setHousing] = useState(stored.housing);
  const [district, setDistrict] = useState(stored.district);
  const [block, setBlock] = useState(stored.block ?? "");
  const [openCat, setOpenCat] = useState<Category | null>(null);
  const [current, setCurrent] = useState<CurrentId | "">("");
  const [targets, setTargets] = useState<ProviderId[]>([]);
  const [expiry, setExpiry] = useState<ExpiryId>("6m+");
  const [fibreSpeed, setFibreSpeed] = useState<FibreSpeedId | "">("any");
  const [businessSpeed, setBusinessSpeed] = useState<BusinessSpeedId | "">("any");
  const [mobileNeed, setMobileNeed] = useState<MobileNeedId | "">("");
  const [esports, setEsports] = useState(false);
  const [error, setError] = useState<"address" | "current" | "">("");
  const [searching, setSearching] = useState(false);
  const [guessedHousing, setGuessedHousing] = useState<Housing | "">("");

  const open = openCat !== null;
  const addressOptional = openCat !== "broadband";

  useEffect(() => {
    if (!openCat || openCat === "business" || housing || !estate.trim()) {
      setGuessedHousing("");
      return;
    }
    let cancel = false;
    void import("@/components/housing-guess")
      .then((mod) => {
        if (!cancel) setGuessedHousing(mod.resolvedHousing(estate.trim()) ?? "");
      })
      .catch(() => {});
    return () => {
      cancel = true;
    };
  }, [openCat, housing, estate]);

  const housingValue = (
    !openCat || openCat === "business" ? "" : housing || guessedHousing || ""
  ) as Housing | "";
  const pendingSearch = openCat
    ? compactSearch(
        toPortInSearch({
          cat: openCat,
          estate: estate.trim() || undefined,
          housing: housingValue || undefined,
          current,
          targets,
          fibreSpeed,
          businessSpeed,
          mobileNeed,
          esports,
          expiry,
        }),
      )
    : undefined;

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenCat(null);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function rememberAddress(next: { estate?: string; housing?: string; district?: string; block?: string }) {
    const estateValue = (next.estate ?? estate).trim();
    const housingValue = next.housing ?? housing;
    const districtValue = next.district ?? district;
    const blockValue = next.block ?? block;
    setInquiry({
      estate: estateValue,
      housing: housingValue,
      district: districtValue,
      block: blockValue,
    });
  }

  function onPickEstate(hit: PickedHit) {
    const nextEstate = pickedEstateLabel(hit, locale);
    const nextHousing = hit.housing;
    setEstate(nextEstate);
    if (nextHousing) setHousing(nextHousing);
    else {
      void import("@/components/housing-guess")
        .then((mod) => {
          const guessed = mod.resolvedHousing(hit.name);
          if (!guessed) return;
          setHousing(guessed);
          setInquiry({
            estate: nextEstate,
            housing: guessed,
            district: hit.district,
            block,
          });
        })
        .catch(() => {});
    }
    if (hit.district) setDistrict(hit.district);
    rememberAddress({
      estate: nextEstate,
      housing: nextHousing ?? housing,
      district: hit.district,
      block,
    });
    if (error === "address") setError("");
  }

  function openService(cat: Category) {
    setOpenCat(cat);
    setCurrent("");
    setTargets([]);
    setExpiry("6m+");
    setFibreSpeed(cat === "broadband" ? "any" : "");
    setBusinessSpeed(cat === "business" ? "any" : "");
    setMobileNeed("");
    setEsports(false);
    setError("");
    setSearching(false);
    void router.preloadRoute({ to: "/plans", search: { cat } });
  }

  function submit(event: { preventDefault: () => void; metaKey?: boolean; ctrlKey?: boolean; shiftKey?: boolean; altKey?: boolean; button?: number }) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || (event.button ?? 0) !== 0) return;
    event.preventDefault();
    if (searching || !openCat || !pendingSearch) return;
    if (!current) {
      setError("current");
      document.getElementById("intake-current")?.scrollIntoView({ block: "center" });
      return;
    }
    const fullEstate = estate.trim();
    const search = pendingSearch;
    setSearching(true);
    setInquiry({
      estate: fullEstate,
      housing: housingValue,
      district,
      block,
      currentProvider: currentLabel(current),
      targetProvider: targetListLabel(targets),
      expiry: expiryLabel(expiry),
      need: needLabel(
        openCat,
        openCat === "mobile" ? mobileNeed : openCat === "business" ? businessSpeed : fibreSpeed,
        esports,
      ),
      serviceType: serviceTypeLabel(openCat),
      esports,
      source: "filter",
    });
    window.setTimeout(() => {
      void navigate({ to: "/plans", search, hash: "plan-list" });
    }, 0);
  }

  return (
    <div className="relative z-10 rounded-xl bg-card p-4 shadow-[var(--shadow-border)] sm:p-5">
      <p className="text-sm font-medium">{t("intakePickService")}</p>
      <div className="mt-4 space-y-2">
        <label htmlFor="intake-estate" className="text-xs font-medium tracking-wider text-muted">
          {t("estateLabel")}
        </label>
        <EstateSuggest
          id="intake-estate"
          value={estate}
          onChange={(value) => {
            setEstate(value);
            if (error === "address") setError("");
          }}
          placeholder={t("intakeAddressPh")}
          onSelect={onPickEstate}
        />
        {estate.trim() ? (
          <LazyIsland>
            <HousingGuessNote query={estate} applied={(housing || undefined) as Housing | undefined} />
          </LazyIsland>
        ) : null}
        <p className="text-xs text-muted">{t("intakeAddressHint")}</p>
        <PartialBoundary>
          <AiFilterEntry className="pt-1" />
        </PartialBoundary>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {SERVICES.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.cat}
              type="button"
              data-service={item.cat}
              onClick={() => openService(item.cat)}
              className="chip-press flex min-h-[5.75rem] flex-col items-start rounded-xl bg-surface px-3.5 py-3 text-left outline-none hover:bg-border focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              <Icon className="size-5 text-primary" aria-hidden="true" />
              <span className="mt-2 text-sm font-semibold">{t(item.title)}</span>
              <span className="mt-0.5 text-xs leading-snug text-muted">{t(item.hint)}</span>
            </button>
          );
        })}
      </div>

      {open && openCat && typeof document !== "undefined"
        ? createPortal(
            <>
              <div className="intake-overlay" onClick={() => setOpenCat(null)} />
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="intake-sheet flex flex-col bg-card text-fg"
              >
            <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
              <div>
                <p id={titleId} className="text-base font-semibold">
                  {t(SERVICES.find((item) => item.cat === openCat)!.title)}
                </p>
                <p className="mt-0.5 text-xs text-muted">{t(SERVICES.find((item) => item.cat === openCat)!.hint)}</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                className="inline-flex size-11 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-fg"
                aria-label={t("intakeSheetClose")}
                onClick={() => setOpenCat(null)}
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4">
              <fieldset>
                <legend className="text-xs font-medium tracking-wider text-muted">
                  {addressOptional ? t("intakeAddressOptional") : t("estateLabel")}
                </legend>
                <div className="mt-2 space-y-2">
                  <EstateSuggest
                    id="intake-sheet-estate"
                    value={estate}
                    onChange={(value) => {
                      setEstate(value);
                      if (error === "address") setError("");
                    }}
                    placeholder={t("intakeAddressPh")}
                    onSelect={onPickEstate}
                  />
                  <p className="text-xs text-muted">
                    {openCat === "business"
                      ? t("intakeAddressOptionalHintBiz")
                      : addressOptional
                        ? t("intakeAddressOptionalHint")
                        : t("intakeAddressHint")}
                  </p>
                  {error === "address" ? (
                    <p className="text-sm text-hot">{t("intakeAddressRequired")}</p>
                  ) : null}
                </div>
              </fieldset>

              <IntakeFields
                jelly
                cat={openCat}
                housing={housing}
                onHousing={setHousing}
                current={current}
                onCurrent={(id) => {
                  setCurrent(id);
                  setTargets((prev) => dropConflictingTargets(id, prev));
                  if (error === "current") setError("");
                }}
                targets={targets}
                onTargets={setTargets}
                expiry={expiry}
                onExpiry={setExpiry}
                fibreSpeed={fibreSpeed}
                onFibreSpeed={(id) => {
                  setEsports(false);
                  setFibreSpeed(id);
                }}
                businessSpeed={businessSpeed}
                onBusinessSpeed={setBusinessSpeed}
                mobileNeed={mobileNeed}
                onMobileNeed={setMobileNeed}
                esports={esports}
                onEsports={(next) => {
                  setEsports(next);
                  setFibreSpeed(next ? "2500" : "any");
                }}
                currentError={error === "current" ? t("intakeNeedCurrent") : undefined}
              />
            </div>

            <div className="border-t border-border px-4 py-3">
              {error === "current" ? (
                <p className="mb-2 text-sm text-hot">{t("intakeNeedCurrent")}</p>
              ) : null}
              {pendingSearch ? (
                <Button
                  asChild
                  size="lg"
                  className={searching ? "action-apply pointer-events-none w-full" : "action-apply w-full"}
                >
                  <Link
                    to="/plans"
                    search={pendingSearch}
                    hash="plan-list"
                    aria-busy={searching}
                    onClick={submit}
                  >
                    {searching ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
                    {searching ? (locale === "en" ? "Searching" : "搜尋中") : t("intakeCta")}
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>
            </>,
            document.body,
          )
        : null}
    </div>
  );
}
