import { encodeAddress } from "@wonderland/interop-addresses";

export const getInteropAddress = (address:string) => {
    return encodeAddress(
        {
            version: 1,
            chainType: "eip155",
            chainReference: "11155111", // Sepolia
            address: address,
        },
        { format: "hex" },
    );
}