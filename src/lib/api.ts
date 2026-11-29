import { Car, Command, CommandRequest } from "@/types";
import { getAvailableVariants, isCarAvailable } from "@/lib/carAvailability";

const API_BASE_URL = "/api/proxy";
const USE_MOCK = false; // Set to false to use real API

const MOCK_CARS: Car[] = [
    {
        id: 1,
        model: "Mock Car",
        transmission: "Automatic",
        fuelType: "Gasoline",
        engine: "2.0L",
        isAvailable: "Disponible",
        location: "Algiers",
        brand_id: 1,
        brand: { id: 1, name: "Mock Brand" },
        colors: ["Black", "Silver"],
        features: [],
        images: [],
        variants: [
            {
                id: 1,
                car_model_id: 1,
                color: "Black",
                year: 2023,
                condition: "neuf",
                mileage: 0,
                price: 25000,
                taxe_price: 500,
                isAvailable: true,
            },
            {
                id: 2,
                car_model_id: 1,
                color: "Silver",
                year: 2022,
                condition: "occasion",
                mileage: 15000,
                price: 26000,
                taxe_price: 500,
                isAvailable: true,
            },
        ],
    }
];

const MOCK_COMMANDS: { [key: string]: Command } = {
    "CMD123": {
        id: 1,
        commandNumber: "CMD123",
        client_id: 1,
        car_variant_id: 1,
        color: "Black",
        partner_id: null,
        status: "Pending",
        totalPrice: 25500,
        deposit: 5000,
        price: 25000,
        delivery_price: 500,
        paymentStatus: "Pending",
        comments: null,
        deliveredAt: null,
        container_id: null,
        client: {
            id: 1,
            firstName: "John",
            lastName: "Doe",
            phoneNumber: "123456789",
            address: "123 Mock Street",
            email: "john.doe@example.com",
            wilaya: "Algiers",
        },
        car_variant: {
            id: 1,
            car_model_id: 1,
            color: "Black",
            year: 2023,
            condition: "neuf",
            mileage: 0,
            price: 25000,
            taxe_price: 500,
            isAvailable: true,
            car_model: MOCK_CARS[0],
        },
        container: null,
    }
};

export async function createCommand(data: CommandRequest): Promise<{ commandNumber: string }> {
    if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        return { commandNumber: "CMD123" };
    }
    const res = await fetch(`${API_BASE_URL}/commandes`, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        
        if (res.status === 422) {
            if (errorData?.errors?.partner_code) {
                throw new Error("Le code partenaire saisi est introuvable ou invalide.");
            }
            if (errorData?.errors?.car_variant_id) {
                throw new Error("Cette variante n’est plus disponible à la vente. Veuillez en choisir une autre.");
            }
            throw new Error("Certaines informations saisies sont invalides. Veuillez vérifier le formulaire.");
        }
        
        throw new Error("Une erreur inattendue est survenue lors de l'envoi de votre commande.");
    }
    return res.json();
}



// Helper function to transform image URLs from API
const transformCarImages = (car: Car): Car => {
    // Use direct backend storage URL for images (not proxy) so Next.js Image optimization works
    const STORAGE_BASE_URL = process.env.NEXT_PUBLIC_STORAGE_URL || "https://sinodz-backend.ohmacore.cloud/storage";

    return {
        ...car,
        // The backend will filter these too; keep this as rolling-deploy protection.
        variants: getAvailableVariants(car.variants),
        images: car.images.map(img => ({
            ...img,
            image: img.image.startsWith('http') ? img.image : `${STORAGE_BASE_URL}/${img.image}`
        }))
    };
};

export async function getCars(location?: string): Promise<Car[]> {
    if (USE_MOCK) {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 800));
        return MOCK_CARS.filter(isCarAvailable).map(transformCarImages);
    }

    const url = location
        ? `${API_BASE_URL}/cars?location=${encodeURIComponent(location)}`
        : `${API_BASE_URL}/cars`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch cars");
    const json = await res.json();
    const cars: Car[] = json.data || [];
    return cars.filter(isCarAvailable).map(transformCarImages);
}

export async function getCar(id: number): Promise<Car | undefined> {
    if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 500));
        const car = MOCK_CARS.find(c => c.id === id);
        return car ? transformCarImages(car) : undefined;
    }

    const res = await fetch(`${API_BASE_URL}/cars/${id}`);
    if (res.status === 404) return undefined;
    if (!res.ok) throw new Error("Impossible de charger ce véhicule.");
    const json = await res.json();
    const car: Car = json.data || json;
    return transformCarImages(car);
}

export async function getCommand(commandNumber: string, phone: string): Promise<Command | null> {
    if (USE_MOCK) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return MOCK_COMMANDS[commandNumber] || null;
    }

    const res = await fetch(`${API_BASE_URL}/commandes/${encodeURIComponent(commandNumber)}?phone=${encodeURIComponent(phone)}`);
    if (!res.ok) {
        if (res.status === 404) return null;
        throw new Error("Failed to fetch command");
    }
    return res.json();
}
