import React, { createContext, useContext, useMemo, useReducer } from "react";
import { initialEquipments, initialCarts, initialCartRequests } from "../data/staticData";
import { addDays } from "../data/date";

const AppDataContext = createContext(null);

function reducer(state, action) {
  switch (action.type) {
    case "EQUIPMENTS_WASHED": {
      const now = new Date();
      const cleanUntil = addDays(now, 7);
      const refs = new Set(action.refs || []);
      return {
        ...state,
        equipments: state.equipments.map((e) =>
          refs.has(e.ref)
            ? {
                ...e,
                lastCleanedAt: now.toISOString(),
                cleanUntil: new Date(cleanUntil.setHours(23, 59, 59, 0)).toISOString()
              }
            : e
        )
      };
    }
    case "REQUEST_ASSIGN_CART": {
      const { requestId, cartRef } = action;
      return {
        ...state,
        requests: state.requests.map((r) =>
          r.id === requestId
            ? { ...r, cartRef, status: "en cours" }
            : r
        )
      };
    }
    case "REQUEST_ADD_EQUIPMENT": {
      const { requestId, equipmentRef } = action;
      return {
        ...state,
        requests: state.requests.map((r) => {
          if (r.id !== requestId) return r;
          if (r.pickedEquipmentRefs.includes(equipmentRef)) return r;
          return { ...r, pickedEquipmentRefs: [...r.pickedEquipmentRefs, equipmentRef] };
        })
      };
    }
    case "REQUEST_REMOVE_EQUIPMENT": {
      const { requestId, equipmentRef } = action;
      return {
        ...state,
        requests: state.requests.map((r) => {
          if (r.id !== requestId) return r;
          return { ...r, pickedEquipmentRefs: r.pickedEquipmentRefs.filter((x) => x !== equipmentRef) };
        })
      };
    }
    case "REQUEST_DONE": {
      const { requestId } = action;
      return {
        ...state,
        requests: state.requests.map((r) => (r.id === requestId ? { ...r, status: "prêt" } : r))
      };
    }
    default:
      return state;
  }
}

export function AppDataProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, {
    equipments: initialEquipments,
    carts: initialCarts,
    requests: initialCartRequests
  });

  const api = useMemo(() => {
    const getEquipmentByRef = (ref) => state.equipments.find((e) => e.ref === ref) || null;
    const getCartByRef = (ref) => state.carts.find((c) => c.ref === ref) || null;
    const getRequestById = (id) => state.requests.find((r) => r.id === id) || null;

    return {
      equipments: state.equipments,
      carts: state.carts,
      requests: state.requests,
      getEquipmentByRef,
      getCartByRef,
      getRequestById,
      washEquipments: (refs) => dispatch({ type: "EQUIPMENTS_WASHED", refs }),
      assignCart: (requestId, cartRef) => dispatch({ type: "REQUEST_ASSIGN_CART", requestId, cartRef }),
      addEquipmentToRequest: (requestId, equipmentRef) => dispatch({ type: "REQUEST_ADD_EQUIPMENT", requestId, equipmentRef }),
      removeEquipmentFromRequest: (requestId, equipmentRef) => dispatch({ type: "REQUEST_REMOVE_EQUIPMENT", requestId, equipmentRef }),
      markRequestDone: (requestId) => dispatch({ type: "REQUEST_DONE", requestId })
    };
  }, [state]);

  return <AppDataContext.Provider value={api}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used within AppDataProvider");
  return ctx;
}