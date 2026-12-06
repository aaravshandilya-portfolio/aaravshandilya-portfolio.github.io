import streamlit as st
from bundle import ROOT, load_bundle

st.set_page_config(page_title="Aarav Shandilya | Research", page_icon=str(ROOT / "static/as.png"), layout="wide", initial_sidebar_state="collapsed")
html, css, js, data = st.cache_data(load_bundle)()
data["section"] = st.query_params.get("section", "")
portfolio = st.components.v2.component("research_portfolio", html=html, css=css, js=js)
portfolio(key="portfolio", data=data)
