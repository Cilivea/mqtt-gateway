import { Client } from "cil-gw";
import { BlockCommunication } from "./block_communication";

const EdgeHost = "mqtt://127.0.0.1"
const EdgePort = 1884
const GatewayID = "8efa9759-9299-4a6c-9ae2-8ddfe858df95"

const LocalHost = "mqtt://127.0.0.1"
const LocalPort = 1885


let cil_client = new Client(EdgeHost, EdgePort, GatewayID)
let block_client = new BlockCommunication(GatewayID, LocalHost, { port: LocalPort }, {})

cil_client.on_block_value_received((_gw_id, block_id, name, value) => {
    if (name === "value") {
        block_client.push_block_value(block_id, value)
    }
})

block_client.on_block_up((block_id, name, value) => {
    cil_client.send_block_value(block_id, name, value, 1)
})