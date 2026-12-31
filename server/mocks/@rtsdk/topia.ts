/**
 * Stateful stand-in for the SDK. Data objects are kept in memory, so tests can run the real
 * controllers and utils and then check what was stored.
 */
const setPath = (target: any, path: string, value: unknown) => {
  const keys = path.split(".");
  const last = keys.pop()!;
  const parent = keys.reduce((node, key) => (node[key] ??= {}), target);
  parent[last] = value;
};

export const __mock = {
  dataObject: undefined as any,
  visitor: {} as Record<string, unknown>,
  getDroppedAsset: jest.fn(),
  getVisitor: jest.fn(),
  setDataObject: jest.fn(),
  updateDataObject: jest.fn(),
  triggerParticle: jest.fn(),

  reset() {
    this.dataObject = undefined;
    this.visitor = { profileId: "profile-1", displayName: "Ada", isAdmin: false };

    this.setDataObject.mockImplementation(async (dataObject: object) => {
      this.dataObject = structuredClone(dataObject);
    });
    this.updateDataObject.mockImplementation(async (dataObject: object) => {
      this.dataObject ??= {};
      Object.entries(dataObject).forEach(([path, value]) => setPath(this.dataObject, path, structuredClone(value)));
    });
    this.triggerParticle.mockResolvedValue({ success: true });
    this.getVisitor.mockImplementation(async () => ({ ...this.visitor, triggerParticle: this.triggerParticle }));
    this.getDroppedAsset.mockImplementation(async (id: string) => {
      const asset = {
        id,
        dataObject: undefined as any,
        fetchDataObject: async () => {
          asset.dataObject = structuredClone(this.dataObject);
        },
        setDataObject: this.setDataObject,
        updateDataObject: this.updateDataObject,
      };
      return asset;
    });
  },
};

export class Topia {
  constructor(_config: any) {}
}

export class DroppedAssetFactory {
  constructor(_topia: any) {}
  get = (...args: any[]) => __mock.getDroppedAsset(...args);
}

export class VisitorFactory {
  constructor(_topia: any) {}
  get = (...args: any[]) => __mock.getVisitor(...args);
}
