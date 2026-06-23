import mqtt, { MqttClient } from "mqtt";
import * as MQTTPattern from "mqtt-pattern";

type BlockCommunicationOpts = {
    prefix?: string;
};

type UpHandler = (uuid: string, value_name: string, value: Value) => void;

export class BlockCommunication {
    client: MqttClient;
    prefix: string;
    block_handlers: UpHandler[] = [];
    gateway_handlers: UpHandler[] = [];
    uuid: string;

    constructor(
        gateway_uuid: string,
        broker_url: string,
        broker_params?: mqtt.IClientOptions,
        opts?: BlockCommunicationOpts,
    ) {
        this.client = mqtt.connect(broker_url, broker_params);

        if (opts === undefined) {
            opts = {};
        }

        this.prefix = opts.prefix ?? "";
        this.uuid = gateway_uuid;
        this.client.on("connect", () => {
            this.client.subscribe(`${this.prefix}+`);
            this.client.subscribe(`${this.prefix}+/name`);
            console.log(`[LOCAL BROKER] Sub to ${this.prefix}+`);
            console.log(`[LOCAL BROKER] Sub to ${this.prefix}+/name`);
        });

        this.client.on("message", (topic, payload) => {
            console.log(`[LOCAL BROKER] Received message on topic ${topic}`);
            if (this.prefix !== "") {
                let tmp = topic.split("/");
                tmp.shift();
                topic = tmp.join("/");
            }

            let val = MQTTPattern.exec("+block_id", topic);
            if (val !== null) {
                for (let handler of this.block_handlers) {
                    console.log(payload.toString());
                    handler(
                        val.block_id,
                        "value",
                        JSON.parse(payload.toString())["value"],
                    );
                }
                return;
            }

            let val2 = MQTTPattern.exec("+block_id/name", topic);
            if (val2 !== null) {
                for (let handler of this.block_handlers) {
                    handler(
                        val2.block_id,
                        "name",
                        JSON.parse(payload.toString()),
                    );
                }
                return;
            }
        });
    }

    on_block_up(handler: UpHandler) {
        this.block_handlers.push(handler);
    }

    push_block_value(uuid: string, value: Value) {
        console.log("pushing down value", uuid, value);
        console.log("topic", `down/${uuid}`);
        this.client.publish(
            `${this.prefix}down/${uuid}`,
            JSON.stringify({ value: value }),
            { retain: false },
            () => {},
        );
    }

    push_block_name(uuid: string, value: Value) {}
}
