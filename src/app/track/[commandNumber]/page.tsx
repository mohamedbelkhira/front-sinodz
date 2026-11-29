import { redirect } from "next/navigation";

interface PageProps {
    params: Promise<{
        commandNumber: string;
    }>;
}

export default async function CommandDetailPage({ params }: PageProps) {
    const { commandNumber } = await params;
    const decodedCommandNumber = decodeURIComponent(commandNumber);

    // Tracking now requires the customer's phone number. Preserve old links by
    // forwarding them to the secure form with the command number pre-filled.
    redirect(`/track?cmd=${encodeURIComponent(decodedCommandNumber)}`);
}
