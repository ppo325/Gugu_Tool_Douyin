import {gzipSync} from 'node:zlib';
export function varint(value){let n=BigInt(value),bytes=[];do{bytes.push(Number(n&127n)|(n>127n?128:0));n>>=7n;}while(n);return Buffer.from(bytes);}
export const uint=(field,value)=>Buffer.concat([varint(field*8),varint(value)]);
export function bytes(field,value){const data=Buffer.from(value);return Buffer.concat([varint(field*8+2),varint(data.length),data]);}
export function giftPayload(count=1){return Buffer.concat([
  bytes(1,Buffer.concat([uint(2,123),uint(3,456)])),uint(2,789),uint(5,count),
  bytes(7,Buffer.concat([uint(1,321),bytes(3,'咕咕大王')])),uint(9,1),
  bytes(15,Buffer.concat([uint(5,789),uint(12,100),bytes(16,'测试礼物')]))
]);}
export function pushFrame({sequence=1,offset=1,method='WebcastGiftMessage',payload=giftPayload(),compressed=true,ack=true}={}){
  const message=Buffer.concat([bytes(1,method),bytes(2,payload),uint(3,123),uint(5,offset)]);
  const response=Buffer.concat([bytes(1,message),bytes(2,'cursor'),uint(9,Number(ack))]);
  return Buffer.concat([uint(1,sequence),uint(2,sequence+100),...(compressed?[bytes(5,Buffer.concat([bytes(1,'compress_type'),bytes(2,'gzip')]))]:[]),bytes(8,compressed?gzipSync(response):response)]);
}
