import type { ReactNode } from "react";
import { EsportsLineToggle } from "@/components/esports-line-tag";
import { FilterOptionButton } from "@/components/filter-sheet";
import { sheetCarrierLabel, sheetExpiryLabel, sheetHousingLabel, sheetSpeedLabel } from "@/lib/filter-sheet-labels";
import { filterChipText } from "@/lib/filter-chip";
import { useI18n } from "@/lib/i18n";
import type { Category, Housing, ProviderId } from "@/lib/plans";
import {
  BUSINESS_SPEEDS,
  EXPIRY_OPTIONS,
  FIBRE_SPEEDS,
  MOBILE_NEEDS,
  currentOptions,
  excludeProvider,
  isTargetConflict,
  targetOptions,
  targetOptionsForPlans,
  togglePreferredTarget,
  type BusinessSpeedId,
  type CurrentId,
  type ExpiryId,
  type FibreSpeedId,
  type MobileNeedId,
} from "@/lib/port-in";
import { HOUSING_OPTIONS } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Chip({
  selected,
  urgent,
  disabled,
  title,
  dataId,
  jelly = false,
  onSelect,
  children,
}: {
  selected: boolean;
  urgent?: boolean;
  disabled?: boolean;
  title?: string;
  dataId?: string;
  jelly?: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  const button = (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      title={title}
      data-chip={dataId}
      onClick={onSelect}
      className={cn(
        "chip-press inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
        jelly && "jelly-chip",
        disabled
          ? "cursor-not-allowed bg-surface text-muted opacity-40"
          : selected && urgent
            ? "bg-hot text-hot-foreground"
            : selected
              ? "bg-primary text-primary-foreground"
              : "bg-surface text-fg hover:bg-border",
      )}
    >
      {children}
    </button>
  );
  if (disabled && title) {
    return (
      <span title={title} className="inline-flex">
        {button}
      </span>
    );
  }
  return button;
}

const HOUSING_KEYS = {
  public: "housingPublic",
  hos: "housingHos",
  private: "housingPrivate",
  village: "housingVillage",
} as const;

export function IntakeFields({
  cat,
  housing,
  onHousing,
  current,
  onCurrent,
  targets,
  onTargets,
  expiry,
  onExpiry,
  fibreSpeed,
  onFibreSpeed,
  businessSpeed,
  onBusinessSpeed,
  mobileNeed,
  onMobileNeed,
  esports,
  onEsports,
  currentError,
  extraHousing,
  jelly = false,
  sheet = false,
  omitHousing = false,
  targetChoices: targetChoicesOverride,
}: {
  cat: Category;
  housing: string;
  onHousing: (id: Housing) => void;
  current: CurrentId | "";
  onCurrent: (id: CurrentId) => void;
  targets: readonly ProviderId[];
  onTargets: (ids: ProviderId[]) => void;
  expiry: ExpiryId | "";
  onExpiry: (id: ExpiryId) => void;
  fibreSpeed: FibreSpeedId | "";
  onFibreSpeed: (id: FibreSpeedId) => void;
  businessSpeed: BusinessSpeedId | "";
  onBusinessSpeed: (id: BusinessSpeedId) => void;
  mobileNeed: MobileNeedId | "";
  onMobileNeed: (id: MobileNeedId | "") => void;
  esports: boolean;
  onEsports: (next: boolean) => void;
  currentError?: string;
  extraHousing?: ReactNode;
  jelly?: boolean;
  sheet?: boolean;
  omitHousing?: boolean;
  /** Carriers to show. When omitted, the full category list is used. */
  targetChoices?: ReturnType<typeof targetOptionsForPlans>;
}) {
  const { t, tx, locale, providerName } = useI18n();
  const chip = (id: string, label: string) => filterChipText(id, label, locale, providerName, tx);
  const showHousing = cat === "broadband" || cat === "home5g";
  const providerChoices = currentOptions(cat);
  const targetChoices = targetChoicesOverride ?? targetOptions(cat);
  const targetOrder = targetOptions(cat).map((option) => option.id);
  const zh = locale !== "en";
  const carrierOrder = ["all", "hkbn", "netvigator", "hgc", "smartone", "cmhk", "icable", "three", "csl", "other", "none"];
  const orderedTargets =
    cat === "mobile"
      ? [...targetChoices]
      : [...targetChoices].sort((a, b) => carrierOrder.indexOf(a.id) - carrierOrder.indexOf(b.id));

  if (sheet) {
    const group = (title: string, hint: string | undefined, layout: string, body: ReactNode, id?: string) => (
      <div id={id} className="py-2">
        <div className="mb-2.5 flex items-center justify-between">
          <p className="text-xs font-semibold text-slate-600">{title}</p>
          {hint ? <span className="text-[11px] font-normal text-slate-400">{hint}</span> : null}
        </div>
        <div className={layout}>{body}</div>
      </div>
    );
    const currentTitle = cat === "mobile" ? (zh ? "現時手機用緊邊間？" : "Current mobile carrier") : zh ? "現時用緊邊間寬頻？" : "Current broadband provider";
    const targetTitle = cat === "mobile" ? (zh ? "心水／目標電訊商（選填）" : "Preferred carrier (optional)") : zh ? "心水／目標電訊商（選填）" : "Preferred provider (optional)";
    return (
      <>
        {showHousing && !omitHousing ? (
          group(
            zh ? "樓宇類型" : "Housing type",
            undefined,
            "grid grid-cols-3 gap-2 sm:grid-cols-6",
            <>
              {HOUSING_OPTIONS.map((option) => (
                <FilterOptionButton key={option.id} selected={housing === option.id} onSelect={() => onHousing(option.id)}>
                  {sheetHousingLabel(option.id, zh ? "zh" : "en")}
                </FilterOptionButton>
              ))}
              {extraHousing}
            </>,
          )
        ) : null}
        {group(
          currentTitle,
          undefined,
          "flex flex-wrap gap-2",
          providerChoices.map((option) => (
            <FilterOptionButton
              key={option.id}
              selected={current === option.id}
              dataId={`current-${option.id}`}
              onSelect={() => onCurrent(option.id)}
            >
              {sheetCarrierLabel(option.id, cat, zh ? "zh" : "en")}
            </FilterOptionButton>
          )),
          "intake-current",
        )}
        {currentError ? <p className="py-2 text-sm text-hot">{currentError}</p> : null}
        {group(
          targetTitle,
          undefined,
          "flex flex-wrap gap-2",
          orderedTargets.map((option) => {
            const blocked = isTargetConflict(current, option.id);
            const picked = option.id !== "all" && targets.includes(option.id);
            return (
              <FilterOptionButton
                key={option.id}
                selected={!blocked && (option.id === "all" ? targets.length === 0 : picked)}
                disabled={blocked}
                title={blocked ? t("intakeTargetHint") : undefined}
                dataId={`target-${option.id}`}
                onSelect={() => {
                  if (blocked) return;
                  onTargets(togglePreferredTarget(targets, option.id, targetOrder));
                }}
              >
                {sheetCarrierLabel(option.id, cat, zh ? "zh" : "en")}
              </FilterOptionButton>
            );
          }),
        )}
        {group(
          zh ? "合約幾時到期？" : "Contract expiry",
          undefined,
          "grid grid-cols-2 gap-2 sm:grid-cols-4",
          EXPIRY_OPTIONS.map((option) => (
            <FilterOptionButton
              key={option.id}
              selected={expiry === option.id}
              dataId={`expiry-${option.id}`}
              onSelect={() => onExpiry(option.id)}
            >
              {sheetExpiryLabel(option.id, zh ? "zh" : "en")}
            </FilterOptionButton>
          )),
        )}
        {cat === "broadband"
          ? group(
              zh ? "網速需求" : "Speed requirement",
              undefined,
              "grid grid-cols-2 gap-2 sm:grid-cols-4",
              <>
                {FIBRE_SPEEDS.map((option) => (
                  <FilterOptionButton
                    key={option.id}
                    selected={fibreSpeed === option.id && !esports}
                    dataId={`speed-${option.id}`}
                    onSelect={() => onFibreSpeed(option.id)}
                  >
                    {sheetSpeedLabel(option.id, option.label, zh ? "zh" : "en")}
                  </FilterOptionButton>
                ))}
                <FilterOptionButton selected={esports} dataId="speed-gaming" onSelect={() => onEsports(!esports)}>
                  {sheetSpeedLabel("gaming", "", zh ? "zh" : "en")}
                </FilterOptionButton>
              </>,
            )
          : null}
        {cat === "business"
          ? group(
              zh ? "網速需求" : "Speed requirement",
              undefined,
              "grid grid-cols-2 gap-2 sm:grid-cols-4",
              BUSINESS_SPEEDS.map((option) => (
                <FilterOptionButton
                  key={option.id}
                  selected={businessSpeed === option.id}
                  dataId={`biz-speed-${option.id}`}
                  onSelect={() => onBusinessSpeed(option.id)}
                >
                  {option.id === "any" ? sheetSpeedLabel(option.id, option.label, zh ? "zh" : "en") : chip(option.id, option.label)}
                </FilterOptionButton>
              )),
            )
          : null}
        {cat === "mobile"
          ? group(
              zh ? "計劃特色／數據需求" : "Plan type & data",
              undefined,
              "flex flex-wrap gap-2",
              MOBILE_NEEDS.map((option) => (
                <FilterOptionButton
                  key={option.id}
                  selected={mobileNeed === option.id}
                  dataId={`need-${option.id}`}
                  onSelect={() => onMobileNeed(mobileNeed === option.id ? "" : option.id)}
                >
                  {chip(option.id, option.label)}
                </FilterOptionButton>
              )),
            )
          : null}
      </>
    );
  }

  return (
    <>
      {showHousing ? (
        <fieldset>
          <legend className="text-xs font-medium tracking-wider text-muted">{t("intakeHousing")}</legend>
          <div className={cn("mt-2 flex flex-wrap gap-2", jelly && "jelly-row")}>
            {HOUSING_OPTIONS.map((option) => (
              <Chip
                jelly={jelly}
                key={option.id} selected={housing === option.id} onSelect={() => onHousing(option.id)}>
                {t(HOUSING_KEYS[option.id])}
              </Chip>
            ))}
            {extraHousing}
          </div>
        </fieldset>
      ) : null}

      <fieldset id="intake-current">
        <legend className="text-xs font-medium tracking-wider text-muted">
          {cat === "mobile" ? t("intakeCurrentMobile") : t("intakeCurrentBb")}
        </legend>
        <div className={cn("mt-2 flex flex-wrap gap-2", jelly && "jelly-row")}>
          {providerChoices.map((option) => (
            <Chip
                jelly={jelly}
              key={option.id}
              selected={current === option.id}
              dataId={`current-${option.id}`}
              onSelect={() => onCurrent(option.id)}
            >
              {chip(option.id, option.label)}
            </Chip>
          ))}
        </div>
        {currentError ? <p className="mt-2 text-sm text-hot">{currentError}</p> : null}
      </fieldset>

      <fieldset>
        <legend className="text-xs font-medium tracking-wider text-muted">{t("intakeTarget")}</legend>
        <div className={cn("mt-2 flex flex-wrap gap-2", jelly && "jelly-row")}>
          {targetChoices.map((option) => {
            const blocked = isTargetConflict(current, option.id);
            const picked = option.id !== "all" && targets.includes(option.id);
            return (
              <Chip
                jelly={jelly}
                key={option.id}
                selected={!blocked && (option.id === "all" ? targets.length === 0 : picked)}
                disabled={blocked}
                title={blocked ? t("intakeTargetHint") : undefined}
                dataId={`target-${option.id}`}
                onSelect={() => {
                  if (blocked) return;
                  onTargets(togglePreferredTarget(targets, option.id, targetOrder));
                }}
              >
                {option.id === "all" ? t("intakeTargetAny") : chip(option.id, option.label)}
              </Chip>
            );
          })}
        </div>
        {excludeProvider(current) ? <p className="mt-2 text-xs text-muted">{t("intakeTargetHint")}</p> : null}
      </fieldset>

      <fieldset>
        <legend className="text-xs font-medium tracking-wider text-muted">{t("intakeExpiry")}</legend>
        <div className={cn("mt-2 flex flex-wrap gap-2", jelly && "jelly-row")}>
          {EXPIRY_OPTIONS.map((option) => (
            <Chip
                jelly={jelly}
              key={option.id}
              selected={expiry === option.id}
              urgent={option.urgent}
              dataId={`expiry-${option.id}`}
              onSelect={() => onExpiry(option.id)}
            >
              {option.urgent
                ? t("intakeUrgent")
                : option.id === "2-3m"
                  ? t("intakeExpiry23")
                  : option.id === "4-6m"
                    ? t("intakeExpiry46")
                    : t("intakeExpiry6")}
            </Chip>
          ))}
        </div>
      </fieldset>

      {cat === "broadband" ? (
        <fieldset>
          <legend className="text-xs font-medium tracking-wider text-muted">{t("intakeSpeedNeed")}</legend>
          <div className={cn("mt-2 flex flex-wrap items-center gap-2", jelly && "jelly-row")}>
            {FIBRE_SPEEDS.map((option) => (
              <Chip
                jelly={jelly}
                key={option.id}
                selected={fibreSpeed === option.id}
                dataId={`speed-${option.id}`}
                onSelect={() => onFibreSpeed(option.id)}
              >
                {option.id === "any" ? t("intakeSpeedAny") : chip(option.id, option.label)}
              </Chip>
            ))}
            <EsportsLineToggle
              armed={esports}
              onToggle={() => onEsports(!esports)}
            />
          </div>
        </fieldset>
      ) : null}

      {cat === "business" ? (
        <fieldset>
          <legend className="text-xs font-medium tracking-wider text-muted">{t("intakeSpeedNeed")}</legend>
          <div className={cn("mt-2 flex flex-wrap gap-2", jelly && "jelly-row")}>
            {BUSINESS_SPEEDS.map((option) => (
              <Chip
                jelly={jelly}
                key={option.id}
                selected={businessSpeed === option.id}
                dataId={`biz-speed-${option.id}`}
                onSelect={() => onBusinessSpeed(option.id)}
              >
                {option.id === "any" ? t("intakeSpeedAny") : chip(option.id, option.label)}
              </Chip>
            ))}
          </div>
        </fieldset>
      ) : null}

      {cat === "mobile" ? (
        <fieldset>
          <legend className="text-xs font-medium tracking-wider text-muted">{t("intakeMobileNeed")}</legend>
          <div className={cn("mt-2 flex flex-wrap gap-2", jelly && "jelly-row")}>
            {MOBILE_NEEDS.map((option) => (
              <Chip
                jelly={jelly}
                key={option.id}
                selected={mobileNeed === option.id}
                dataId={`need-${option.id}`}
                onSelect={() => onMobileNeed(mobileNeed === option.id ? "" : option.id)}
              >
                {chip(option.id, option.label)}
              </Chip>
            ))}
          </div>
        </fieldset>
      ) : null}
    </>
  );
}
