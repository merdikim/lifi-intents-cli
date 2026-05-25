import { ethers } from 'ethers';
import { config } from 'dotenv'
config()

const privateKey = process.env.PRIVATE_KEY
const provider = new ethers.JsonRpcProvider('https://sepolia.base.org');
const signer = new ethers.Wallet(privateKey, provider);

const userAddress = await signer.getAddress();
const userAddressRaw = userAddress.slice(2); 
const usdc_base = '0x0001000002210514036CbD53842c5426634e7929541eC2318f3dCF7e'
const usdc_arb = '0x0001000002A4B11475faf114eafb1BDbe2F0316DF893fd58CE46AA4d'

const response = await fetch('https://order-dev.li.fi/quote/request', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    user: `0x0001000002210514${userAddressRaw}`,
    intent: {
      intentType: 'oif-swap',
      inputs: [{
        user: `0x0001000002210514${userAddressRaw}`,
        asset: usdc_base,
        amount: '1000000',
      }],
      outputs: [{
        receiver: `0x0001000002A4B114${userAddressRaw}`,
        asset: usdc_arb,
        amount: null,
      }],
      swapType: 'exact-input',
    },
    supportedTypes: ['oif-escrow-v0'],
  }),
});

const { quotes } = await response.json();
console.log(quotes)
// const bestQuote = quotes[0];
// console.log('Output amount:', bestQuote.preview.outputs[0].amount);