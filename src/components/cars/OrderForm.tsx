"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { ArrowUpRight, Check, Copy, LoaderCircle, ShieldCheck } from "lucide-react";
import { createCommand } from "@/lib/api";
import { CarVariant, CommandRequest } from "@/types";
import { getAvailableVariants } from "@/lib/carAvailability";
import { conditionLabel, formatPrice, hasTvn, variantTotal } from "@/lib/presentation";
import { WILAYAS } from "@/lib/wilayas";

interface OrderFormProps { carModel: string; variants: CarVariant[]; colors: string[]; selectedVariant: CarVariant | null; onVariantChange: (variant: CarVariant) => void; }

export function OrderForm({ carModel, variants, colors, selectedVariant, onVariantChange }: OrderFormProps) {
  const available = getAvailableVariants(variants);
  const selected = available.find(variant => variant.id === selectedVariant?.id);
  const [form, setForm] = useState({ firstName: "", lastName: "", phone: "", wilaya: "", address: "", color: "", partnerCode: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (confirmation) successRef.current?.focus(); }, [confirmation]);
  const update = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(previous => ({ ...previous, [event.target.name]: event.target.value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected || submitting) return;
    setSubmitting(true); setError(null);
    const payload: CommandRequest = { firstName: form.firstName.trim(), lastName: form.lastName.trim(), phoneNumber: form.phone.trim(), wilaya: form.wilaya, car_variant_id: selected.id, ...(form.address.trim() && { address: form.address.trim() }), ...(form.color && { color: form.color }), ...(form.partnerCode.trim() && { partner_code: form.partnerCode.trim() }) };
    try { const result = await createCommand(payload); setConfirmation(result.commandNumber); }
    catch (error) { setError(error instanceof Error ? error.message : "La demande n’a pas pu être envoyée. Veuillez réessayer."); }
    finally { setSubmitting(false); }
  };

  if (confirmation) return <div ref={successRef} tabIndex={-1} className="surface border-[#c8dfcd] bg-[#f1f7ef] p-7 sm:p-10"><span className="flex size-12 items-center justify-center rounded-full bg-brand-green text-white"><Check size={24} /></span><p className="eyebrow mt-6">Demande enregistrée</p><h2 className="mt-3 text-3xl">Votre commande est enregistrée.</h2><p className="body-copy mt-4">Votre demande pour {carModel} a bien été reçue. Notre équipe vous recontacte rapidement pour valider votre commande.</p><div className="my-6 rounded-lg border border-[#d4e4d3] bg-white p-4"><p className="text-xs text-muted-foreground">Conservez votre numéro de commande</p><div className="mt-2 flex items-center justify-between gap-3"><strong className="break-all font-mono text-base">{confirmation}</strong><button type="button" className="flex size-10 shrink-0 items-center justify-center rounded border" aria-label={copied ? "Numéro copié" : "Copier le numéro de commande"} onClick={async () => { try { await navigator.clipboard.writeText(confirmation); setCopied(true); } catch { setCopied(false); } }}>{copied ? <Check size={17} /> : <Copy size={17} />}</button></div>{copied && <p role="status" className="mt-2 text-xs text-brand-green">Numéro copié.</p>}</div><Link href={`/track?cmd=${encodeURIComponent(confirmation)}&phone=${encodeURIComponent(form.phone.trim())}`} className="action-dark">Suivre ma commande <ArrowUpRight size={16} /></Link></div>;
  if (!available.length) return <div className="surface p-7"><h2 className="text-xl">Ce véhicule n’est pas disponible actuellement.</h2><Link href="/contact" className="text-link mt-4 text-brand-green">Connaître les prochaines disponibilités <ArrowUpRight size={16} /></Link></div>;

  return <div className="surface p-6 sm:p-8" id="order-form"><p className="eyebrow">Passer commande</p><h2 className="mt-3 text-2xl">Commander ce véhicule</h2><p className="mt-3 text-[13px] leading-6 text-muted-foreground">Renseignez vos coordonnées ci-dessous pour initier votre commande. Notre équipe vous recontactera sans délai.</p>
    <form onSubmit={submit} className="mt-7 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2"><div><label className="form-label" htmlFor="firstName">Prénom *</label><input id="firstName" name="firstName" autoComplete="given-name" required className="form-control" value={form.firstName} onChange={update} placeholder="Votre prénom" /></div><div><label className="form-label" htmlFor="lastName">Nom *</label><input id="lastName" name="lastName" autoComplete="family-name" required className="form-control" value={form.lastName} onChange={update} placeholder="Votre nom" /></div></div>
      <div className="grid gap-4 sm:grid-cols-2"><div><label className="form-label" htmlFor="phone">Téléphone *</label><input id="phone" name="phone" type="tel" autoComplete="tel" required className="form-control" value={form.phone} onChange={update} placeholder="Ex. 0550 00 00 00" /></div><div><label className="form-label" htmlFor="wilaya">Wilaya *</label><select id="wilaya" name="wilaya" required className="form-control" value={form.wilaya} onChange={update}><option value="">Choisir votre wilaya</option>{WILAYAS.map(wilaya => <option key={wilaya}>{wilaya}</option>)}</select></div></div>
      <div><label className="form-label" htmlFor="order-variant">Variante sélectionnée *</label><select id="order-variant" className="form-control" required value={selected?.id || ""} onChange={event => { const variant = available.find(variant => variant.id === Number(event.target.value)); if (variant) onVariantChange(variant); }}><option value="" disabled>Choisir une variante</option>{available.map(variant => <option value={variant.id} key={variant.id}>{conditionLabel(variant.condition)} · {variant.year} · {variant.price > 0 ? formatPrice(variantTotal(variant)) : "Prix sur demande"}</option>)}</select></div>
      {colors.length > 0 && <div><label className="form-label" htmlFor="color">Couleur souhaitée <span className="font-normal text-muted-foreground">(optionnel)</span></label><select id="color" name="color" className="form-control" value={form.color} onChange={update}><option value="">À confirmer avec notre équipe</option>{colors.map(color => <option key={color}>{color}</option>)}</select></div>}
      <details className="rounded-lg border p-4"><summary className="cursor-pointer text-xs font-medium">Adresse et code partenaire <span className="font-normal text-muted-foreground">(optionnel)</span></summary><div className="mt-4 space-y-4"><div><label className="form-label" htmlFor="address">Adresse</label><input id="address" name="address" autoComplete="street-address" className="form-control" value={form.address} onChange={update} placeholder="Rue, quartier…" /></div><div><label className="form-label" htmlFor="partnerCode">Code partenaire</label><input id="partnerCode" name="partnerCode" className="form-control" value={form.partnerCode} onChange={update} maxLength={8} placeholder="Votre code, si vous en avez un" /></div></div></details>
      {selected && <div className="rounded-lg bg-muted p-4"><p className="text-xs text-muted-foreground">{carModel} · {selected.year}</p><div className="mt-2 flex flex-wrap items-center justify-between gap-2"><span className="text-xs">{hasTvn(selected.condition) ? "Véhicule + douane + TVN (150 000 DZD)" : "Véhicule + douane"}</span><strong className="text-base">{selected.price > 0 ? formatPrice(variantTotal(selected)) : "Prix à confirmer"}</strong></div></div>}
      {error && <p className="error-message" role="alert">{error}</p>}
      <button type="submit" disabled={submitting || !selected} className="action-primary w-full">{submitting ? <><LoaderCircle size={17} className="animate-spin" /> Envoi en cours…</> : <>Envoyer ma demande <ArrowUpRight size={17} /></>}</button>
      <p className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground"><ShieldCheck size={14} className="shrink-0 text-brand-green" />Aucun paiement en ligne. Les champs * sont obligatoires.</p>
    </form>
  </div>;
}
