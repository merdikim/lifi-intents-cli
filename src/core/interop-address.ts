import { encodeAddress } from "@wonderland/interop-addresses";

export const getInteropAddress = (address: string, chainReference: string) => {
    return encodeAddress(
        {
            version: 1,
            chainType: "eip155",
            chainReference,
            address: address,
        },
        { format: "hex" },
    );
}
