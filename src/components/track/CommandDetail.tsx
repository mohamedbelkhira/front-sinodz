"use client";

import { Command } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
    Package,
    Truck,
    CheckCircle,
    Clock,
    CreditCard,
    User,
    Car,
    MapPin,
    Ship,
    Calendar,
    ArrowLeft,
    AlertCircle,
    FileText
} from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

interface CommandDetailProps {
    command: Command;
    onBack?: () => void;
}

const getStatusConfig = (status: string) => {
    const statusLower = status.toLowerCase();

    if (statusLower === "delivered" || statusLower === "livré") {
        return { color: "bg-green-500", text: "Livré", icon: CheckCircle, progress: 100, message: "Félicitations ! Votre véhicule a été livré et réceptionné avec succès." };
    } else if (statusLower === "arrived" || statusLower === "arrivé") {
        return { color: "bg-green-600", text: "Arrivé", icon: Package, progress: 85, message: "Votre véhicule est arrivé au port. Nos équipes ont entamé les procédures de dédouanement." };
    } else if (statusLower === "in_shipping" || statusLower === "in shipping" || statusLower === "en expédition" || statusLower === "en transit" || statusLower === "shipping") {
        return { color: "bg-blue-500", text: "En expédition", icon: Truck, progress: 65, message: "Votre véhicule a été expédié et est en cours d'acheminement maritime. Il arrivera bientôt au port de destination." };
    } else if (statusLower === "purchased" || statusLower === "acheté") {
        return { color: "bg-purple-500", text: "Acheté", icon: CreditCard, progress: 50, message: "Votre véhicule a été acheté avec succès et est actuellement en préparation pour son expédition." };
    } else if (statusLower === "confirmed" || statusLower === "confirmé") {
        return { color: "bg-indigo-500", text: "Confirmé", icon: CheckCircle, progress: 30, message: "Votre commande est confirmée. Nous procédons actuellement à l'achat du véhicule auprès de notre fournisseur." };
    } else if (statusLower === "pending" || statusLower === "en attente") {
        return { color: "bg-yellow-500", text: "En attente", icon: Clock, progress: 15, message: "Votre commande est en cours de traitement. Veuillez régler l'acompte de 30% du prix du véhicule pour confirmer votre commande." };
    } else if (statusLower === "cancelled" || statusLower === "annulé") {
        return { color: "bg-red-500", text: "Annulé", icon: AlertCircle, progress: 0, message: "Votre commande a été annulée." };
    }

    return { color: "bg-gray-500", text: status, icon: Package, progress: 0, message: "" };
};

const getPaymentStatusConfig = (status: string) => {
    const statusLower = status.toLowerCase();

    if (statusLower === "paid" || statusLower === "payé" || statusLower === "full") {
        return { color: "bg-green-500", text: "Payé" };
    } else if (statusLower === "partial" || statusLower === "partiel") {
        return { color: "bg-orange-500", text: "Partiel" };
    } else if (statusLower === "unpaid" || statusLower === "non payé") {
        return { color: "bg-red-500", text: "Non Payé" };
    }

    return { color: "bg-gray-500", text: status };
};

export function CommandDetail({ command, onBack }: CommandDetailProps) {
    const statusConfig = getStatusConfig(command.status);
    const paymentConfig = getPaymentStatusConfig(command.paymentStatus);
    const StatusIcon = statusConfig.icon;

    const balance = command.totalPrice - command.deposit;
    const progress = (command.deposit / command.totalPrice) * 100;

    // Access the car model through the variant relationship
    const carModel = command.car_variant?.car_model;

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
            {/* Header */}
            <section className="bg-secondary text-white pt-32 pb-12">
                <div className="container mx-auto px-4">
                    <Button
                        variant="ghost"
                        className="text-white hover:bg-white/10 mb-6"
                        onClick={onBack}
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Retour à la recherche
                    </Button>

                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <p className="text-gray-400 mb-2 text-sm sm:text-base">Numéro de commande</p>
                            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white break-all">
                                {command.commandNumber}
                            </h1>
                        </div>
                        <Badge className={`${statusConfig.color} text-white px-4 py-2 sm:px-6 sm:py-3 text-base sm:text-lg flex items-center gap-2 w-fit`}>
                            <StatusIcon className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
                            {statusConfig.text}
                        </Badge>
                    </div>
                </div>
            </section>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Main Info */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Status Timeline */}
                        <Card className="border-gray-200 shadow-elegant-lg animate-fade-in">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Package className="h-5 w-5 text-primary" />
                                    Suivi de commande
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="relative pt-8 pb-4">
                                    {/* Progress Bar */}
                                    <div className="absolute top-0 left-0 w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-primary transition-all duration-1000"
                                            style={{
                                                width: `${statusConfig.progress}%`
                                            }}
                                        />
                                    </div>

                                    {/* Timeline Steps */}
                                    <div className="flex justify-between text-xs mt-4 relative">
                                        {[
                                            { label: "En attente", icon: Clock, threshold: 15 },
                                            { label: "Confirmé", icon: CheckCircle, threshold: 30 },
                                            { label: "Acheté", icon: CreditCard, threshold: 50 },
                                            { label: "Expédié", icon: Truck, threshold: 65 },
                                            { label: "Arrivé", icon: Package, threshold: 85 },
                                            { label: "Livré", icon: CheckCircle, threshold: 100 }
                                        ].map((step, index) => {
                                            const Icon = step.icon;
                                            const isActive = statusConfig.progress >= step.threshold;
                                            return (
                                                <div key={index} className="flex flex-col items-center gap-2 flex-1">
                                                    <div className={`p-2 md:p-3 rounded-full z-10 shrink-0 ${isActive ? "bg-primary text-white shadow-md shadow-primary/20" : "bg-gray-200 text-gray-400"}`}>
                                                        <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                                                    </div>
                                                    <span className={`font-medium text-center text-[9px] sm:text-[10px] md:text-xs leading-tight ${isActive ? "text-primary" : "text-gray-400"}`}>
                                                        {step.label}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Status Message Alert */}
                                    {statusConfig.message && (
                                        <div className="mt-8 bg-blue-50/50 border border-blue-100 rounded-lg p-4 flex items-start gap-3 shadow-sm animate-fade-in">
                                            <div className="bg-blue-100 p-1.5 rounded-full shrink-0">
                                                <AlertCircle className="h-4 w-4 text-blue-600" />
                                            </div>
                                            <p className="text-sm text-blue-900 leading-relaxed font-medium pt-0.5">
                                                {statusConfig.message}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {/* Dates */}
                                <Separator className="my-6" />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-muted-foreground mb-1">Date de commande</p>
                                        <p className="font-medium">{formatDate(command.created_at || "")}</p>
                                    </div>
                                    {command.deliveredAt && (
                                        <div>
                                            <p className="text-sm text-muted-foreground mb-1">Date de livraison</p>
                                            <p className="font-medium">{formatDate(command.deliveredAt)}</p>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Vehicle Information */}
                        <Card className="border-gray-200 shadow-elegant-lg animate-fade-in" style={{ animationDelay: "100ms" }}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Car className="h-5 w-5 text-primary" />
                                    Informations du véhicule
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-2xl font-bold text-secondary">
                                            {carModel ? `${carModel.brand.name} ${carModel.model}` : "Véhicule"}
                                        </h3>
                                    </div>

                                    <Separator />

                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                                        {command.car_variant && (
                                            <>
                                                <div>
                                                    <p className="text-sm text-muted-foreground mb-1">Année</p>
                                                    <p className="font-medium">{command.car_variant.year}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground mb-1">Kilométrage</p>
                                                    <p className="font-medium">{command.car_variant.mileage} km</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground mb-1">Variante</p>
                                                    <p className="font-medium capitalize">
                                                        {command.car_variant.condition === 'new_under_3_years' ? 'Neuf -3 ans' 
                                                        : command.car_variant.condition === 'used_under_3_years' ? 'Occasion -3 ans' 
                                                        : command.car_variant.condition === 'new' ? 'Neuf' 
                                                        : command.car_variant.condition}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground mb-1">Couleur</p>
                                                    <p className="font-medium">{command.color || command.car_variant.color}</p>
                                                </div>
                                            </>
                                        )}
                                        {carModel && (
                                            <>
                                                <div>
                                                    <p className="text-sm text-muted-foreground mb-1">Transmission</p>
                                                    <p className="font-medium capitalize">{carModel.transmission}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground mb-1">Carburant</p>
                                                    <p className="font-medium capitalize">{carModel.fuelType}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground mb-1">Moteur</p>
                                                    <p className="font-medium">{carModel.engine}</p>
                                                </div>
                                                <div>
                                                    <p className="text-sm text-muted-foreground mb-1">Localisation</p>
                                                    <p className="font-medium">{carModel.location}</p>
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    <Separator />


                                </div>
                            </CardContent>
                        </Card>

                        {/* Shipping Information */}
                        {command.container && (
                            <Card className="border-gray-200 shadow-elegant-lg animate-fade-in" style={{ animationDelay: "200ms" }}>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Ship className="h-5 w-5 text-primary" />
                                        Informations d'expédition
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="bg-primary/5 border border-primary/20 p-4 rounded-lg">
                                            <p className="text-sm text-muted-foreground mb-1">Code conteneur</p>
                                            <p className="text-xl font-bold text-primary">{command.container.code}</p>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-3">
                                                <div>
                                                    <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                                                        <Calendar className="h-3 w-3" />
                                                        Départ estimé
                                                    </p>
                                                    <p className="font-medium">{formatDate(command.container.estimated_departure)}</p>
                                                </div>
                                                {command.container.actual_departure && (
                                                    <div>
                                                        <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                                                            <Calendar className="h-3 w-3" />
                                                            Départ réel
                                                        </p>
                                                        <p className="font-medium text-green-600">{formatDate(command.container.actual_departure)}</p>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="space-y-3">
                                                <div>
                                                    <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                                                        <Calendar className="h-3 w-3" />
                                                        Arrivée estimée
                                                    </p>
                                                    <p className="font-medium">{formatDate(command.container.estimated_arrival)}</p>
                                                </div>
                                                {command.container.actual_arrival && (
                                                    <div>
                                                        <p className="text-sm text-muted-foreground mb-1 flex items-center gap-1">
                                                            <Calendar className="h-3 w-3" />
                                                            Arrivée réelle
                                                        </p>
                                                        <p className="font-medium text-green-600">{formatDate(command.container.actual_arrival)}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* Comments */}
                        {command.comments && (
                            <Card className="border-gray-200 shadow-elegant-lg animate-fade-in" style={{ animationDelay: "300ms" }}>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <FileText className="h-5 w-5 text-primary" />
                                        Notes et commentaires
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                                        <p className="text-secondary">{command.comments}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Right Column - Summary Cards */}
                    <div className="space-y-6">
                        {/* Payment Summary */}
                        <Card className="border-gray-200 shadow-elegant-lg animate-fade-in" style={{ animationDelay: "400ms" }}>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <CreditCard className="h-5 w-5 text-primary" />
                                    Résumé des paiements
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <Badge className={`${paymentConfig.color} text-white mb-4`}>
                                        {paymentConfig.text}
                                    </Badge>

                                    <div className="space-y-3">
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Prix arrivé</span>
                                            <span className="font-semibold">{command.price.toLocaleString()} DZD</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Prix douane</span>
                                            <span className="font-semibold">{command.delivery_price.toLocaleString()} DZD</span>
                                        </div>
                                        <Separator />
                                        <div className="flex justify-between">
                                            <span className="font-semibold">Prix total</span>
                                            <span className="font-bold">{command.totalPrice.toLocaleString()} DZD</span>
                                        </div>
                                        <Separator />
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Montant payé</span>
                                            <span className="font-semibold text-green-600">{command.deposit.toLocaleString()} DZD</span>
                                        </div>
                                        <Separator />
                                        <div className="flex justify-between text-lg">
                                            <span className="font-semibold">Solde restant</span>
                                            <span className="font-bold text-primary">{balance.toLocaleString()} DZD</span>
                                        </div>
                                    </div>

                                    {/* Payment Progress Bar */}
                                    <div className="mt-4 mb-6">
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="text-muted-foreground">Progression</span>
                                            <span className="font-medium">{Math.round(progress)}%</span>
                                        </div>
                                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-green-500 to-green-600 transition-all duration-1000"
                                                style={{ width: `${progress}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Historique des paiements */}
                                    {command.paiements && command.paiements.length > 0 && (
                                        <div className="mt-6 pt-4 border-t border-gray-100">
                                            <h4 className="text-sm font-semibold mb-3 text-secondary">Historique des paiements</h4>
                                            <div className="space-y-3">
                                                {command.paiements.map((payment) => (
                                                    <div key={payment.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                                                        <div>
                                                            <p className="font-medium text-sm text-green-600">{Number(payment.amount).toLocaleString()} DZD</p>
                                                            <p className="text-xs text-muted-foreground capitalize">{payment.payment_method}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-xs font-medium text-gray-600">{formatDate(payment.payment_date)}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>


                    </div>
                </div>
            </div>
        </div>
    );
}
