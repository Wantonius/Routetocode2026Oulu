import {useState,useEffect} from 'react';
import ShoppingItem from '../models/ShoppingItem';
import User from '../models/User';


interface State {
	list:ShoppingItem[];
	isLogged:boolean;
	token:string;
	error:string;
	loading:boolean;
	user:string;
}

interface UrlRequest {
	request:Request;
	action:string;
}

interface Token {
	token:string
}

const useAction = ():{state:State,
					  add:(item:ShoppingItem) => void,
					  remove:(id:number) => void,
					  edit:(item:ShoppingItem) => void} => {

	const [state,setState] = useState<State>({
		list:[],
		isLogged:false,
		error:"",
		token:"",
		loading:false,
		user:""
	})	
	
	const [urlRequest,setUrlRequest] = useState<UrlRequest>({
		request: new Request("",{}),
		action: ""
	})
	
	//HELPER FUNCTIONS
	
	const saveToStorage = (state:State) => {
		sessionStorage.setItem("state",JSON.stringify(state));
	}
	
	const setLoading = (loading:boolean) => {
		setState((state) => {
			return {
				...state,
				loading:loading,
				error:""
			}
		})
	}
	
	const setError = (error:string) => {
		setState((state) => {
			const tempState:State = {
				...state,
				error:error
			}
			saveToStorage(tempState);
			return tempState;
		})
	}
	
	const setUser = (user:string) => {
		setState((state) => {
			const tempState:State = {
				...state,
				user:user
			}
			saveToStorage(tempState);
			return tempState;
		})
	}
	
	const clearState = (error:string) => {
		const tempState:State = {
			list:[],
			isLogged:false,
			loading:false,
			error:error,
			user:"",
			token:""
		}
		saveToStorage(tempState);
		setState(tempState);
	}
	
	useEffect(() => {
		const temp = sessionStorage.getItem("state");
		if(temp) {
			const state:State = JSON.parse(temp);
			setState(state);
			if(state.isLogged) {
				getList(state.token);
			}
		}
	},[]);

	useEffect(() => {
			
		const fetchData = async () => {
				
			const response = await fetch(urlRequest.request);
			if(!response) {
				console.log("Server never responded");
				return;
			}
			if(response.ok) {
				switch(urlRequest.action) {
					case "getlist": {
						const temp = await response.json();
						if(!temp) {
							console.log("Cannot parse database json.");
							return;
						}
						const list = temp as ShoppingItem[];
						setState({
							list:list
						})
						return;
					}
					case "additem":
					case "removeitem":
					case "edititem": {
						getList();
						return;
					}
					default: {
						return;
					}
				}	
			} else {
				console.log("Server responded with status "+response.status+" "+response.statusText);
			}
		}
		
		fetchData();
		
	},[urlRequest]);

	//SHOPPING API
	
	const getList = (token:string) => {
		setUrlRequest({
			request:new Request("/api/shopping",{
				"headers":{
					"token":token
				}
			}),
			action:"getlist"
		})
	}
	
	const add = (item:ShoppingItem) => {
		setUrlRequest({
			request: new Request("/api/shopping",{
				method:"POST",
				headers:{
					"Content-Type":"application/json",
					"token":state.token
				},
				body:JSON.stringify(item)
			}),
			action:"additem"
		})
	}
	
	const remove = (id:string) => {
		setUrlRequest({
			request: new Request("/api/shopping/"+id,{
				method:"DELETE",
				headers:{
					"token":state.token
				}
			}),
			action:"removeitem"
		})
	}
	
	const edit = (item:ShoppingItem) => {
		setUrlRequest({
			request:new Request("/api/shopping/"+item.id,{
				method:"PUT",
				headers:{
					"Content-Type":"application/json",
					"token":state.token
				},
				body:JSON.stringify(item)
			}),
			action:"edititem"
		})
	}
	
	return {state,add,remove,edit}
}

export default useAction;