import Realm from "realm";

class Media extends Realm.Object {
  _id!: Realm.BSON.ObjectId;
  uri!: string;
  type!: string;

  static schema = {
    name: "Media",
    primaryKey: "_id",
    properties: {
      _id: "objectId",
      uri: "string",
      type: "string",
    },
  };
}

class Submission extends Realm.Object {
  _id!: Realm.BSON.ObjectId;
  timestamp!: Date;
  latitude!: number;
  longitude!: number;
  media!: Realm.List<Media>;
  syncStatus!: string;  // PENDING or SYNCED

  static schema = {
    name: "Submission",
    primaryKey: "_id",
    properties: {
      _id: "objectId",
      timestamp: "date",
      latitude: "double",
      longitude: "double",
      media: "Media[]",
      syncStatus: { type: "string", default: "PENDING" },
    },
  };
}

export const realmConfig = {
  schema: [Media, Submission],
  schemaVersion: 1,
};

export default new Realm(realmConfig);
