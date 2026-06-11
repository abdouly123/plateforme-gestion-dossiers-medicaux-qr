import axios from "axios";

const API =
  "http://localhost:5000/api/patients";

export const getPatients =
  async () => {
    const token =
      localStorage.getItem(
        "token"
      );

    const response =
      await axios.get(API, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

    return response.data;
  };

export const createPatient =
  async (data) => {
    const token =
      localStorage.getItem(
        "token"
      );

    const response =
      await axios.post(
        API,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

export const updatePatient =
  async (id, data) => {
    const token =
      localStorage.getItem(
        "token"
      );

    const response =
      await axios.put(
        `${API}/${id}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };

export const deletePatient =
  async (id) => {
    const token =
      localStorage.getItem(
        "token"
      );

    const response =
      await axios.delete(
        `${API}/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

    return response.data;
  };